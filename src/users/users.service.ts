import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserRole } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'passwordHash'>> {
    const email = createUserDto.email.trim().toLowerCase();
    const existing = await this.usersRepository.findOne({ where: { email } });
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const passwordSource =
      (createUserDto as CreateUserDto & { password?: string }).password ??
      'ChangeMe@123';
    const passwordHash = await bcrypt.hash(passwordSource, 10);

    const role: UserRole =
      (createUserDto as CreateUserDto & { role?: UserRole }).role ?? 'student';
    const usn =
      (createUserDto as CreateUserDto & { usn?: string | null }).usn ?? null;

    const user = this.usersRepository.create({
      fullName: createUserDto.fullName ?? 'UniVoice User',
      email,
      usn,
      passwordHash,
      role,
    });

    const saved = await this.usersRepository.save(user);
    const { passwordHash: _removed, ...safeUser } = saved;
    return safeUser;
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }
    return user;
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('LOWER(user.email) = LOWER(:email)', { email })
      .getOne();
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<Omit<User, 'passwordHash'>> {
    const user = await this.findOne(id);
    Object.assign(user, updateUserDto);
    const saved = await this.usersRepository.save(user);
    const { passwordHash: _removed, ...safeUser } = saved;
    return safeUser;
  }

  async remove(id: number): Promise<{ deleted: boolean; id: number }> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
    return { deleted: true, id };
  }
}
