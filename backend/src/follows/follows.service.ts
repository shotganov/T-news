import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FollowActionDto } from './dto/follow-action.dto';

@Injectable()
export class FollowsService {
  constructor(private prisma: PrismaService) {}

  // Подписаться на пользователя
  async followUser(userId: number, data: FollowActionDto) {
    // Проверяем, что пользователь не пытается подписаться на себя
    if (userId === data.followerId) {
      throw new BadRequestException('You cannot follow yourself');
    }

    // Проверяем существование пользователя, на которого подписываются
    const userToFollow = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!userToFollow) {
      throw new NotFoundException('User to follow not found');
    }

    // Проверяем существование подписчика
    const follower = await this.prisma.user.findUnique({
      where: { id: data.followerId },
    });

    if (!follower) {
      throw new NotFoundException('Follower not found');
    }

    // Проверяем, не подписан ли уже
    const existingFollow = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: data.followerId,
          followingId: userId,
        },
      },
    });

    if (existingFollow) {
      throw new ConflictException('Already following this user');
    }

    // Создаем подписку
    await this.prisma.follow.create({
      data: {
        followerId: data.followerId,
        followingId: userId,
      },
    });

    return { message: 'Successfully followed user' };
  }

  // Отписаться от пользователя
  async unfollowUser(userId: number, followerId: number) {
    // Проверяем существование подписки
    const follow = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId: userId,
        },
      },
    });

    if (!follow) {
      throw new NotFoundException('Follow relationship not found');
    }

    // Удаляем подписку
    await this.prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId,
          followingId: userId,
        },
      },
    });

    return { message: 'Successfully unfollowed user' };
  }

  // Получить список подписок (на кого подписан пользователь)
  async getFollowing(userId: number) {
    // Проверяем существование пользователя
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const follows = await this.prisma.follow.findMany({
      where: { followerId: userId },
      include: {
        following: {
          select: {
            id: true,
            username: true,
            avatar: true,
            bio: true,
            _count: {
              select: {
                posts: true,
                followers: true,
                following: true,
              },
            },
          },
        },
      },
    });

    return follows.map(follow => ({
      id: follow.following.id,
      username: follow.following.username,
      avatar: follow.following.avatar,
      bio: follow.following.bio,
      stats: {
        posts: follow.following._count.posts,
        followers: follow.following._count.followers,
        following: follow.following._count.following,
      },
    }));
  }

  // Получить список подписчиков (кто подписан на пользователя)
  async getFollowers(userId: number) {
    // Проверяем существование пользователя
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const follows = await this.prisma.follow.findMany({
      where: { followingId: userId },
      include: {
        follower: {
          select: {
            id: true,
            username: true,
            avatar: true,
            bio: true,
            _count: {
              select: {
                posts: true,
                followers: true,
                following: true,
              },
            },
          },
        },
      },
    });

    return follows.map(follow => ({
      id: follow.follower.id,
      username: follow.follower.username,
      avatar: follow.follower.avatar,
      bio: follow.follower.bio,
      stats: {
        posts: follow.follower._count.posts,
        followers: follow.follower._count.followers,
        following: follow.follower._count.following,
      },
    }));
  }

  // Проверить, подписан ли пользователь на другого пользователя
  async checkIfFollowing(followerId: number, followingId: number) {
    if (followerId === followingId) {
      return { isFollowing: false };
    }

    const follow = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });

    return { isFollowing: !!follow };
  }
}