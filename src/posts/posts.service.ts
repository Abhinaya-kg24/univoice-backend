import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../users/entities/user.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { Post } from './entities/post.entity';

export interface ActiveUser {
  userId: number;
  email: string;
  role: UserRole;
}

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
  ) {}

  async create(createPostDto: CreatePostDto, currentUser: ActiveUser) {
    const category = createPostDto.category ?? 'post';
    const isStaff =
      currentUser.role === 'lecturer' || currentUser.role === 'admin';

    if (category === 'announcement' && !isStaff) {
      throw new ForbiddenException(
        'Only lecturers and admins can publish announcements',
      );
    }

    const isPinned = isStaff ? Boolean(createPostDto.isPinned) : false;

    const post = this.postsRepository.create({
      title: createPostDto.title,
      content: createPostDto.content,
      category,
      isPinned,
      authorId: currentUser.userId,
    });

    return this.postsRepository.save(post);
  }

  findAll() {
    return this.postsRepository.find({
      order: { isPinned: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const post = await this.postsRepository.findOne({ where: { id } });
    if (!post) {
      throw new NotFoundException(`Post #${id} not found`);
    }
    return post;
  }

  async update(
    id: number,
    updatePostDto: UpdatePostDto,
    currentUser: ActiveUser,
  ) {
    const post = await this.findOne(id);
    const isAdmin = currentUser.role === 'admin';
    const isStaff =
      currentUser.role === 'lecturer' || currentUser.role === 'admin';

    if (!isAdmin && post.authorId !== currentUser.userId) {
      throw new ForbiddenException('You can only update your own posts');
    }

    const nextCategory = updatePostDto.category ?? post.category;
    if (nextCategory === 'announcement' && !isStaff) {
      throw new ForbiddenException(
        'Only lecturers and admins can set announcement category',
      );
    }

    if (updatePostDto.isPinned !== undefined && !isStaff) {
      throw new ForbiddenException(
        'Only lecturers and admins can pin or unpin posts',
      );
    }

    const { authorId: _ignoredAuthorId, ...safeUpdate } = updatePostDto;
    Object.assign(post, safeUpdate, { category: nextCategory });

    return this.postsRepository.save(post);
  }

  async remove(id: number, currentUser: ActiveUser) {
    const post = await this.findOne(id);
    const isAdmin = currentUser.role === 'admin';

    if (!isAdmin && post.authorId !== currentUser.userId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    await this.postsRepository.remove(post);
    return { deleted: true, id };
  }
}
