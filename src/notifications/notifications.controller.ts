import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ActiveUser } from '../posts/posts.service';
import { NotificationsService } from './notifications.service';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findAll(@Req() req: Request) {
    const user = req.user as ActiveUser;
    return this.notificationsService.findForUser(user.userId);
  }

  @Patch('read-all')
  markAllAsRead(@Req() req: Request) {
    const user = req.user as ActiveUser;
    return this.notificationsService.markAllAsRead(user.userId);
  }

  @Patch(':id/read')
  markAsRead(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    const user = req.user as ActiveUser;
    return this.notificationsService.markAsRead(id, user.userId);
  }
}
