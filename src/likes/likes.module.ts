import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsModule } from '../notifications/notifications.module';
import { PostsModule } from '../posts/posts.module';
import { Like } from './entities/like.entity';
import { LikesController } from './likes.controller';
import { LikesService } from './likes.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Like]),
    PostsModule,
    NotificationsModule,
  ],
  controllers: [LikesController],
  providers: [LikesService],
  exports: [TypeOrmModule, LikesService],
})
export class LikesModule {}
