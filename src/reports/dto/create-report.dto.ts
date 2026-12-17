import { IsIn, IsInt, IsString, MaxLength, Min, MinLength } from 'class-validator';
import type { ReportTargetType } from '../entities/report.entity';

export class CreateReportDto {
  @IsIn(['post', 'comment'])
  targetType: ReportTargetType;

  @IsInt()
  @Min(1)
  targetId: number;

  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason: string;
}
