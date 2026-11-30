import { Module } from '@nestjs/common';
import { ClustersController } from './controller/clusters/clusters.controller';
import { ClustersService } from './services/clusters/clusters.service';

@Module({
  controllers: [ClustersController],
  providers: [ClustersService],
})
export class ClustersModule {}
