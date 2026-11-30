import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SummaryService } from '../../../summary/services/summary/summary.service';
import { SummaryQueryDTO } from '../../../summary/dtos/summary.dto';

@Controller('summary')
@ApiTags('summary')
export class SummaryController {
  constructor(private readonly summaryService: SummaryService) {}

  @Get()
  @ApiQuery({ name: 'clusterId', required: false, type: Number, minimum: 0 })
  @ApiOkResponse({ description: 'Retorna contagens de engajamento e médias.' })
  getSummary(@Query() summaryQueryDTO: SummaryQueryDTO) {
    return this.summaryService.getSummary(summaryQueryDTO);
  }
}
