import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PrismaClient } from "../generated/prisma/client";

type ProcessedCluster = {
  clusterId: number;
  name: string;
  description: string;
  size: number;
  featureMeans: Record<string, number | null>;
};

type ClustersFile = {
  referenceDate: string;
  seed: number;
  studentCount: number;
  k: number;
  features: string[];
  kSelection: Array<{
    k: number;
    inertia: number;
    silhouette: number;
  }>;
  clusters: ProcessedCluster[];
};

type ProcessedStudent = {
  id: number;
  name: string;
  state: string;
  studyYear: "high_school_1" | "high_school_2" | "high_school_3" | "prep";
  desiredCourse: string;
  schoolType: "public" | "private";
  plan: "standard" | "premium" | "elite";
  mentorshipFrequency: "monthly" | "biweekly";
  enrolledAt: string;
  daysSinceLastActivity: number | null;
  lessonsLast30d: number;
  completedMentorships: number;
  missedMentorships: number;
  avgMentorshipRating: number | null;
  simulationsTaken: number;
  correctRateLanguages: number | null;
  correctRateHuman: number | null;
  correctRateNature: number | null;
  correctRateMath: number | null;
  essaysSubmitted: number;
  avgEssayScore: number | null;
  tenureDays: number;
  clusterId: number;
};

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });
const processedDir = resolve(process.cwd(), "../data/processed");

async function readJson<T>(fileName: string): Promise<T> {
  const content = await readFile(resolve(processedDir, fileName), "utf8");
  return JSON.parse(content) as T;
}

async function main(): Promise<void> {
  const clustersFile = await readJson<ClustersFile>("clusters.json");
  const students = await readJson<ProcessedStudent[]>("students.json");
  const referenceDate = new Date(`${clustersFile.referenceDate}T00:00:00.000Z`);

  const result = await prisma.$transaction(async (tx) => {
    const previousRun = await tx.clusteringRun.findFirst({
      where: {
        seed: clustersFile.seed,
        referenceDate,
        k: clustersFile.k,
      },
    });

    if (previousRun) {
      await tx.clusteringRun.delete({ where: { id: previousRun.id } });
    }

    const run = await tx.clusteringRun.create({
      data: {
        seed: clustersFile.seed,
        referenceDate,
        studentCount: clustersFile.studentCount,
        k: clustersFile.k,
        features: clustersFile.features,
        kSelection: clustersFile.kSelection,
      },
    });

    const clusters = await Promise.all(
      clustersFile.clusters.map((cluster) =>
        tx.cluster.create({
          data: {
            clusterNumber: cluster.clusterId,
            name: cluster.name,
            description: cluster.description,
            size: cluster.size,
            featureMeans: cluster.featureMeans,
            runId: run.id,
          },
        }),
      ),
    );

    const clusterIds = new Map(
      clusters.map((cluster) => [cluster.clusterNumber, cluster.id]),
    );

    await tx.student.createMany({
      data: students.map((student) => {
        const clusterId = clusterIds.get(student.clusterId);
        if (!clusterId) {
          throw new Error(`Cluster ${student.clusterId} não encontrado.`);
        }

        return {
          sourceId: student.id,
          name: student.name,
          state: student.state,
          studyYear: student.studyYear,
          desiredCourse: student.desiredCourse,
          schoolType: student.schoolType,
          plan: student.plan,
          mentorshipFrequency: student.mentorshipFrequency,
          enrolledAt: new Date(`${student.enrolledAt}T00:00:00.000Z`),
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
          runId: run.id,
          clusterId,
        };
      }),
    });

    return { runId: run.id, clusters: clusters.length, students: students.length };
  });

  console.log(`Seed concluído: ${result.students} alunos, ${result.clusters} clusters.`);
}

main()
  .catch((error: unknown) => {
    console.error("Falha no seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
