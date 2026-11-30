import { Injectable } from '@nestjs/common';
import { engagementBand } from '../../../common/engagement-band';
import { StudentQueryDTO } from '../../dtos/students.dto';
import { PrismaService } from '../../../prisma/prisma.service';
import { Prisma } from '../../../../generated/prisma/client';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStudents(query: StudentQueryDTO) {
    const run = await this.prisma.clusteringRun.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { id: true },
    });

    if (!run) {
      return {
        data: [],
        meta: {
          page: query.page,
          pageSize: query.pageSize,
          total: 0,
          totalPages: 0,
        },
      };
    }

    const where: Prisma.StudentWhereInput = { runId: run.id };

    if (query.clusterId !== undefined) {
      where.cluster = { clusterNumber: query.clusterId, runId: run.id };
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { state: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.studyYear) where.studyYear = query.studyYear as never;
    if (query.plan) where.plan = query.plan as never;

    const databaseSortField = query.sortBy === 'id' ? 'sourceId' : query.sortBy;
    const orderBy = {
      [databaseSortField]: query.sortOrder,
    } as Prisma.StudentOrderByWithRelationInput;
    const [total, students] = await Promise.all([
      this.prisma.student.count({ where }),
      this.prisma.student.findMany({
        where,
        orderBy: [orderBy, { sourceId: 'asc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        include: { cluster: { select: { clusterNumber: true, name: true } } },
      }),
    ]);
    const totalPages = Math.ceil(total / query.pageSize);

    const data = students.map((student) => {
      let avgCorrectRate: number | null;

      if (
        student.correctRateLanguages !== null &&
        student.correctRateHuman !== null &&
        student.correctRateNature !== null &&
        student.correctRateMath !== null
      ) {
        const totalCorrectRate =
          student.correctRateLanguages +
          student.correctRateHuman +
          student.correctRateNature +
          student.correctRateMath;

        avgCorrectRate = Math.round((totalCorrectRate / 4) * 10 ** 4) / 10 ** 4;
      } else {
        avgCorrectRate = null;
      }

      return {
        id: student.id,
        name: student.name,
        studyYear: student.studyYear,
        plan: student.plan,
        clusterId: student.cluster.clusterNumber,
        clusterName: student.cluster.name,
        engagementBand: engagementBand(student.daysSinceLastActivity),
        daysSinceLastActivity: student.daysSinceLastActivity,
        completedMentorships: student.completedMentorships,
        avgCorrectRate,
      };
    });

    return {
      data,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages,
      },
    };
  }
}
