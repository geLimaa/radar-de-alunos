import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type {
  Cluster,
  ClustersFile,
  FeatureMeans,
  Student,
} from './data.types';

@Injectable()
export class DataService implements OnModuleInit {
  students!: Student[];
  clustersFile!: ClustersFile;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    const run = await this.prisma.clusteringRun.findFirst({
      orderBy: { createdAt: 'desc' },
      include: { clusters: true, students: true },
    });

    if (!run) {
      throw new Error('Nenhuma execução de clusterização encontrada no banco.');
    }

    const clustersById = new Map(
      run.clusters.map((cluster) => [cluster.id, cluster.clusterNumber]),
    );

    this.students = run.students.map((student) => ({
      id: student.sourceId,
      name: student.name,
      state: student.state,
      studyYear: student.studyYear,
      desiredCourse: student.desiredCourse as Student['desiredCourse'],
      schoolType: student.schoolType,
      plan: student.plan,
      mentorshipFrequency: student.mentorshipFrequency,
      enrolledAt: formatDate(student.enrolledAt),
      daysSinceLastActivity: student.daysSinceLastActivity,
      lessonsLast30d: student.lessonsLast30d,
      completedMentorships: student.completedMentorships,
      missedMentorships: student.missedMentorships,
      avgMentorshipRating: student.avgMentorshipRating,
      simulationsTaken: student.simulationsTaken,
      correctRateLanguages: student.correctRateLanguages,
      correctRateHuman: student.correctRateHuman,
      correctRateNature: student.correctRateNature,
      correctRateMath: student.correctRateMath,
      essaysSubmitted: student.essaysSubmitted,
      avgEssayScore: student.avgEssayScore,
      tenureDays: student.tenureDays,
      clusterId: clustersById.get(student.clusterId)!,
    }));

    this.clustersFile = {
      referenceDate: formatDate(run.referenceDate),
      seed: run.seed,
      studentCount: run.studentCount,
      k: run.k,
      features: run.features as string[],
      kSelection: run.kSelection as unknown as ClustersFile['kSelection'],
      clusters: run.clusters.map((cluster) => ({
        clusterId: cluster.clusterNumber,
        name: cluster.name,
        description: cluster.description,
        size: cluster.size,
        featureMeans: cluster.featureMeans as unknown as FeatureMeans,
      })),
    };
  }

  findCluster(clusterId: number): Cluster | undefined {
    return this.clustersFile.clusters.find(
      (cluster) => cluster.clusterId === clusterId,
    );
  }
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
