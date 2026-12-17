import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActiveUser } from '../posts/posts.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportStatusDto } from './dto/update-report-status.dto';
import { Report } from './entities/report.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private readonly reportsRepository: Repository<Report>,
  ) {}

  create(createReportDto: CreateReportDto, currentUser: ActiveUser) {
    const report = this.reportsRepository.create({
      reporterId: currentUser.userId,
      targetType: createReportDto.targetType,
      targetId: createReportDto.targetId,
      reason: createReportDto.reason,
    });
    return this.reportsRepository.save(report);
  }

  findAll() {
    return this.reportsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(id: number, updateReportStatusDto: UpdateReportStatusDto) {
    const report = await this.reportsRepository.findOne({ where: { id } });
    if (!report) {
      throw new NotFoundException(`Report #${id} not found`);
    }

    report.status = updateReportStatusDto.status;
    return this.reportsRepository.save(report);
  }
}
