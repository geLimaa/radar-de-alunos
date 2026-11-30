import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class ClustersService {
  constructor(private readonly prisma: PrismaService) {}

  async fetchClustersData() {
    const run = await this.prisma.clusteringRun.findFirst({
      orderBy: { createdAt: 'desc' },
      include: { clusters: true },
    });

    if (!run) {
      return {
        referenceDate: null,
        k: 0,
        studentCount: 0,
        kSelection: [],
        data: [],
      };
    }

    const data = run.clusters.map((cluster) => ({
      clusterId: cluster.clusterNumber,
      name: cluster.name,
      description: cluster.description,
      size: cluster.size,
      featureMeans: cluster.featureMeans,
      share: Math.round((cluster.size / run.studentCount) * 10 ** 4) / 10000,
    }));

    return {
      referenceDate: run.referenceDate.toISOString().slice(0, 10),
      k: run.k,
      studentCount: run.studentCount,
      kSelection: run.kSelection,
      data,
    };
  }
}
