import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ClustersService } from '../../services/clusters/clusters.service';

@Controller('clusters')
@ApiTags('clusters')
export class ClustersController {
  constructor(private clusterService: ClustersService) {}

  @Get()
  @ApiOkResponse({
    description: 'Retorna a execução e os clusters mais recentes.',
  })
  getClusters() {
    return this.clusterService.fetchClustersData();
  }
}
