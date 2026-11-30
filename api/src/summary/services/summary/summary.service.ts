import { Injectable, NotFoundException } from '@nestjs/common';
import { SummaryQueryDTO } from '../../dtos/summary.dto';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '../../../../generated/prisma/client';

@Injectable()
export class SummaryService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(query: SummaryQueryDTO) {
    const run = await this.prisma.clusteringRun.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { id: true, referenceDate: true },
    });

    if (!run) {
      return this.emptySummary(query.clusterId ?? null, null);
    }

    const where: Prisma.StudentWhereInput = { runId: run.id };

    if (query.clusterId !== undefined) {
      const cluster = await this.prisma.cluster.findFirst({
        where: { runId: run.id, clusterNumber: query.clusterId },
        select: { id: true },
      });
      if (!cluster) {
        throw new NotFoundException('Cluster não encontrado');
      }
      where.clusterId = cluster.id;
    }

    const [totalStudents, aggregate, engagement] = await Promise.all([
      this.prisma.student.count({ where }),
      this.prisma.student.aggregate({
        where,
        _avg: {
          correctRateLanguages: true,
          correctRateHuman: true,
          correctRateNature: true,
          correctRateMath: true,
          avgEssayScore: true,
          completedMentorships: true,
          lessonsLast30d: true,
        },
      }),
      this.getEngagementCounts(where),
    ]);

    return {
      referenceDate: run.referenceDate.toISOString().slice(0, 10),
      clusterId: query.clusterId ?? null,
      totalStudents,
      engagement,
      averages: {
        correctRateLanguages: round(aggregate._avg.correctRateLanguages, 4),
        correctRateHuman: round(aggregate._avg.correctRateHuman, 4),
        correctRateNature: round(aggregate._avg.correctRateNature, 4),
        correctRateMath: round(aggregate._avg.correctRateMath, 4),
        avgEssayScore: round(aggregate._avg.avgEssayScore, 2),
        completedMentorships: round(aggregate._avg.completedMentorships, 2),
        lessonsLast30d: round(aggregate._avg.lessonsLast30d, 2),
      },
    };
  }

  private async getEngagementCounts(where: Prisma.StudentWhereInput) {
    const [engaged, slipping, disengaged, never] = await Promise.all([
      this.prisma.student.count({
        where: { AND: [where, { daysSinceLastActivity: { gte: 0, lte: 14 } }] },
      }),
      this.prisma.student.count({
        where: {
          AND: [where, { daysSinceLastActivity: { gte: 15, lte: 30 } }],
        },
      }),
      this.prisma.student.count({
        where: { AND: [where, { daysSinceLastActivity: { gt: 30 } }] },
      }),
      this.prisma.student.count({
        where: { AND: [where, { daysSinceLastActivity: null }] },
      }),
    ]);
    return { engaged, slipping, disengaged, never };
  }

  private emptySummary(clusterId: number | null, referenceDate: string | null) {
    return {
      referenceDate,
      clusterId,
      totalStudents: 0,
      engagement: { engaged: 0, slipping: 0, disengaged: 0, never: 0 },
      averages: {
        correctRateLanguages: null,
        correctRateHuman: null,
        correctRateNature: null,
        correctRateMath: null,
        avgEssayScore: null,
        completedMentorships: null,
        lessonsLast30d: null,
      },
    };
  }
}

function round(value: number | null, decimals: number): number | null {
  return value === null
    ? null
    : Math.round(value * 10 ** decimals) / 10 ** decimals;
}
