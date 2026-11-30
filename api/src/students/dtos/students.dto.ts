import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

const studentSortFields = [
  'id',
  'name',
  'studyYear',
  'plan',
  'daysSinceLastActivity',
  'completedMentorships',
] as const;

export type StudentSortField = (typeof studentSortFields)[number];

export class StudentQueryDTO {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  clusterId?: number;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['high_school_1', 'high_school_2', 'high_school_3', 'prep'])
  studyYear?: string;

  @IsOptional()
  @IsIn(['standard', 'premium', 'elite'])
  plan?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20;

  @IsOptional()
  @IsIn(studentSortFields)
  sortBy: StudentSortField = 'id';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc' = 'asc';
}
