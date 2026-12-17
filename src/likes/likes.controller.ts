import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ActiveUser } from '../posts/posts.service';
import { LikesService } from './likes.service';

@Controller('likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':postId/toggle')
  toggle(@Param('postId', ParseIntPipe) postId: number, @Req() req: Request) {
    const user = req.user as ActiveUser;
    return this.likesService.toggle(postId, user.userId);
  }

  @Get('post/:postId')
  getPostLikes(@Param('postId', ParseIntPipe) postId: number) {
    return this.likesService.getPostLikes(postId);
  }
}
