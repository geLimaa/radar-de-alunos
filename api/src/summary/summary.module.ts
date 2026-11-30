import { Module } from '@nestjs/common';
import { SummaryController } from './controller/summary/summary.controller';
import { SummaryService } from './services/summary/summary.service';

@Module({
  controllers: [SummaryController],
  providers: [SummaryService],
})
export class SummaryModule {}
