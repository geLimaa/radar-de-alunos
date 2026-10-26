import { DataService } from './data.service';

describe('DataService', () => {
  it('carrega a execução mais recente do banco', async () => {
    const prisma = {
      clusteringRun: {
        findFirst: jest.fn().mockResolvedValue({
          seed: 42,
          referenceDate: new Date('2026-01-15T00:00:00.000Z'),
          studentCount: 1,
          k: 1,
          features: ['tenureDays'],
          kSelection: [],
          createdAt: new Date('2026-01-15T00:00:00.000Z'),
          clusters: [
            {
              id: 'cluster-db-id',
              clusterNumber: 0,
              name: 'Constantes',
              description: 'Alunos constantes',
              size: 1,
              featureMeans: { tenureDays: 100 },
            },
          ],
          students: [
            {
              sourceId: 1,
              name: 'Ana',
              state: 'PA',
              studyYear: 'prep',
              desiredCourse: 'medicine',
              schoolType: 'private',
              plan: 'premium',
              mentorshipFrequency: 'biweekly',
              enrolledAt: new Date('2025-01-15T00:00:00.000Z'),
              daysSinceLastActivity: 2,
              lessonsLast30d: 10,
              completedMentorships: 2,
              missedMentorships: 0,
              avgMentorshipRating: 5,
              simulationsTaken: 1,
              correctRateLanguages: 0.8,
              correctRateHuman: 0.8,
              correctRateNature: 0.8,
              correctRateMath: 0.8,
              essaysSubmitted: 1,
              avgEssayScore: 0.9,
              tenureDays: 365,
              clusterId: 'cluster-db-id',
            },
          ],
        }),
      },
    };

    const service = new DataService(prisma as never);

    await service.onModuleInit();

    expect(prisma.clusteringRun.findFirst).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
      include: { clusters: true, students: true },
    });
    expect(service.students).toHaveLength(1);
    expect(service.students[0].clusterId).toBe(0);
    expect(service.clustersFile.clusters).toHaveLength(1);
    expect(service.findCluster(0)?.name).toBe('Constantes');
    expect(service.findCluster(99)).toBeUndefined();
  });

  it('falha quando não existe execução no banco', async () => {
    const prisma = {
      clusteringRun: { findFirst: jest.fn().mockResolvedValue(null) },
    };
    const service = new DataService(prisma as never);

    await expect(service.onModuleInit()).rejects.toThrow(
      'Nenhuma execução de clusterização encontrada no banco.',
    );
  });
});
