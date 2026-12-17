import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationsService } from '../notifications/notifications.service';
import { Post } from '../posts/entities/post.entity';
import { ActiveUser } from '../posts/posts.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Comment } from './entities/comment.entity';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentsRepository: Repository<Comment>,
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(createCommentDto: CreateCommentDto, currentUser: ActiveUser) {
    const post = await this.postsRepository.findOne({
      where: { id: createCommentDto.postId },
    });
    if (!post) {
      throw new NotFoundException(`Post #${createCommentDto.postId} not found`);
    }

    const comment = this.commentsRepository.create({
      body: createCommentDto.body,
      postId: createCommentDto.postId,
      authorId: currentUser.userId,
    });

    const saved = await this.commentsRepository.save(comment);

    if (post.authorId !== currentUser.userId) {
      await this.notificationsService.create(
        post.authorId,
        'comment',
        `New comment on your post "${post.title}".`,
      );
    }

    return saved;
  }

  findAll(postId?: number) {
    if (postId !== undefined) {
      return this.commentsRepository.find({
        where: { postId },
        order: { createdAt: 'ASC' },
      });
    }

    return this.commentsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const comment = await this.commentsRepository.findOne({ where: { id } });
    if (!comment) {
      throw new NotFoundException(`Comment #${id} not found`);
    }
    return comment;
  }

  async update(
    id: number,
    updateCommentDto: UpdateCommentDto,
    currentUser: ActiveUser,
  ) {
    const comment = await this.findOne(id);
    const isAdmin = currentUser.role === 'admin';

    if (!isAdmin && comment.authorId !== currentUser.userId) {
      throw new ForbiddenException('You can only update your own comments');
    }

    const { authorId: _ignoredAuthorId, postId: _ignoredPostId, ...safeUpdate } =
      updateCommentDto;
    Object.assign(comment, safeUpdate);

    return this.commentsRepository.save(comment);
  }

  async remove(id: number, currentUser: ActiveUser) {
    const comment = await this.findOne(id);
    const isAdmin = currentUser.role === 'admin';

    if (!isAdmin && comment.authorId !== currentUser.userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.commentsRepository.remove(comment);
    return { deleted: true, id };
  }
}
