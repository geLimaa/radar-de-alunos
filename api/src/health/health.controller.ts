import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

@Controller('health')
@ApiTags('health')
export class HealthController {
  @Get()
  @ApiOkResponse({ description: 'Verifica se a API está disponível.' })
  check(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
