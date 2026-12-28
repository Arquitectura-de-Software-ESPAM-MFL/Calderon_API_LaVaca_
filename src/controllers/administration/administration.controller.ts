import { Controller, Get, Param, Patch } from '@nestjs/common';
import { AdministrationService } from '../../services/administration/administration.service.js';

@Controller('administration')
export class AdministrationController {
  constructor(
    private readonly administrationService: AdministrationService,
  ) {}

  @Patch('users/:id/block')
  blockUser(@Param('id') id: string) {
    return this.administrationService.blockUser(id);
  }

  @Patch('users/:id/unblock')
  unblockUser(@Param('id') id: string) {
    return this.administrationService.unblockUser(id);
  }

  @Get('metrics')
  getMetrics() {
    return this.administrationService.getMetrics();
  }
}