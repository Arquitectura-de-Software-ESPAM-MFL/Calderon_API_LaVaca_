import { Controller, Get } from '@nestjs/common';
import { ReportsService } from '../../services/reports/reports.service.js';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('monthly-goals')
  getMonthlyGoalsReport() {
    return this.reportsService.getMonthlyGoalsReport();
  }

  @Get('top-contributor')
  getTopContributorReport() {
    return this.reportsService.getTopContributorReport();
  }
}