import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationsService } from '../notifications/notifications.service';
import { Post } from '../posts/entities/post.entity';
import { Like } from './entities/like.entity';

@Injectable()
export class LikesService {
  constructor(
    @InjectRepository(Like)
    private readonly likesRepository: Repository<Like>,
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async toggle(postId: number, userId: number) {
    const post = await this.postsRepository.findOne({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException(`Post #${postId} not found`);
    }

    const existing = await this.likesRepository.findOne({
      where: { postId, userId },
    });

    if (existing) {
      await this.likesRepository.remove(existing);
      const count = await this.likesRepository.count({ where: { postId } });
      return { postId, liked: false, count };
    }

    const like = this.likesRepository.create({ postId, userId });
    await this.likesRepository.save(like);

    if (post.authorId !== userId) {
      await this.notificationsService.create(
        post.authorId,
        'like',
        `Someone liked your post "${post.title}".`,
      );
    }

    const count = await this.likesRepository.count({ where: { postId } });
    return { postId, liked: true, count };
  }

  async getPostLikes(postId: number) {
    const post = await this.postsRepository.findOne({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException(`Post #${postId} not found`);
    }

    const count = await this.likesRepository.count({ where: { postId } });
    return { postId, count };
  }
}
