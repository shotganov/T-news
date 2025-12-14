import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateUserDto) {
    // Проверяем, что username не пустой
    if (!data.username || data.username.trim() === '') {
      throw new BadRequestException('Username is required');
    }

    // Проверяем, что password не пустой
    if (!data.password || data.password.trim() === '') {
      throw new BadRequestException('Password is required');
    }

    // Проверяем длину пароля (минимум 6 символов)
    if (data.password.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters long');
    }

    // Проверяем длину пароля (максимум 50 символов)
    if (data.password.length > 50) {
      throw new BadRequestException('Password must not exceed 50 characters');
    }

    // Убираем пробелы по краям у username
    const username = data.username.trim();
    
    // Проверяем длину username
    if (username.length < 3) {
      throw new BadRequestException('Username must be at least 3 characters long');
    }
    
    if (username.length > 50) {
      throw new BadRequestException('Username must not exceed 50 characters');
    }

    // Проверяем уникальность username
    const existing = await this.prisma.user.findUnique({
      where: { username: username },
    });

    if (existing) {
      throw new ConflictException('Username already exists');
    }

    // Хешируем пароль
    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(data.password, salt);

    // Создаем пользователя
    const user = await this.prisma.user.create({
      data: {
        username: username,
        passwordHash,
        avatar: data.avatar?.trim(),
        bio: data.bio?.trim(),
      },
    });

    // Убираем пароль из ответа
    const { passwordHash: _, ...result } = user;
    return result;
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        avatar: true,
        bio: true,
      },
    });
    return users;
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        avatar: true,
        bio: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async update(id: number, data: UpdateUserDto) {
    // Проверяем существование пользователя
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Создаем объект для обновления
    const updateData: any = {};

    // Если меняем username, проверяем его
    if (data.username !== undefined) {
      const username = data.username.trim();
      
      if (username === '') {
        throw new BadRequestException('Username cannot be empty');
      }
      
      if (username.length < 3) {
        throw new BadRequestException('Username must be at least 3 characters long');
      }
      
      if (username.length > 50) {
        throw new BadRequestException('Username must not exceed 50 characters');
      }

      // Проверяем уникальность только если username изменился
      if (username !== user.username) {
        const existing = await this.prisma.user.findUnique({
          where: { username: username },
        });
        if (existing) {
          throw new ConflictException('Username already taken');
        }
      }
      
      updateData.username = username;
    }

    // Обрабатываем avatar
    if (data.avatar !== undefined) {
      updateData.avatar = data.avatar.trim() || null;
    }
    
    // Обрабатываем bio
    if (data.bio !== undefined) {
      updateData.bio = data.bio.trim() || null;
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        username: true,
        avatar: true,
        bio: true,
      },
    });

    return updated;
  }

  async remove(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.delete({ where: { id } });
    return { message: 'User deleted' };
  }
}