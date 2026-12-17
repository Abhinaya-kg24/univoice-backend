import { IsIn } from 'class-validator';
import type { ReportStatus } from '../entities/report.entity';

export class UpdateReportStatusDto {
  @IsIn(['pending', 'reviewed', 'resolved', 'dismissed'])
  status: ReportStatus;
}
