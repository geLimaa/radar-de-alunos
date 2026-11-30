import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { StudentsService } from '../../services/students/students.service';
import { StudentQueryDTO } from '../../dtos/students.dto';

@Controller('students')
@ApiTags('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @ApiQuery({ name: 'clusterId', required: false, type: Number, minimum: 0 })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({
    name: 'studyYear',
    required: false,
    enum: ['high_school_1', 'high_school_2', 'high_school_3', 'prep'],
  })
  @ApiQuery({
    name: 'plan',
    required: false,
    enum: ['standard', 'premium', 'elite'],
  })
  @ApiQuery({ name: 'page', required: false, type: Number, minimum: 1 })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    type: Number,
    minimum: 1,
    maximum: 100,
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: [
      'id',
      'name',
      'studyYear',
      'plan',
      'daysSinceLastActivity',
      'completedMentorships',
    ],
  })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'] })
  @ApiOkResponse({ description: 'Retorna alunos paginados e seus metadados.' })
  getStudents(@Query() studentQueryDTO: StudentQueryDTO) {
    return this.studentsService.getStudents(studentQueryDTO);
  }
}
