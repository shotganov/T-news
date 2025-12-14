import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  // Получить все посты пользователя
  async getUserPosts(userId: number) {
    // Проверяем существует ли пользователь
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const posts = await this.prisma.post.findMany({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });

    return posts.map(post => ({
      id: post.id,
      userId: post.userId,
      content: post.content,
      user: post.user,
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
    }));
  }

  // Создать пост
  async createPost(userId: number, data: CreatePostDto) {
    // Проверяем существует ли пользователь
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const post = await this.prisma.post.create({
      data: {
        userId,
        content: data.content,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });

    return {
      id: post.id,
      userId: post.userId,
      content: post.content,
      user: post.user,
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
    };
  }

  // Удалить пост
  async deletePost(postId: number, userId: number) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Проверяем, что пост принадлежит пользователю
    if (post.userId !== userId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    await this.prisma.post.delete({
      where: { id: postId },
    });

    return { message: 'Post deleted successfully' };
  }

  // Лайкнуть пост
  async likePost(postId: number, userId: number) {
    // Проверяем существует ли пост
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Проверяем существует ли пользователь
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Проверяем, не лайкнул ли уже
    const existingLike = await this.prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    if (existingLike) {
      throw new ConflictException('Post already liked');
    }

    // Создаем лайк
    await this.prisma.like.create({
      data: {
        postId,
        userId,
      },
    });

    return { message: 'Post liked successfully' };
  }

  // Убрать лайк с поста
  async unlikePost(postId: number, userId: number) {
    // Проверяем существует ли лайк
    const like = await this.prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    if (!like) {
      throw new NotFoundException('Like not found');
    }

    await this.prisma.like.delete({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    return { message: 'Post unliked successfully' };
  }

  // Получить информацию о посте (опционально, может пригодиться)
  async getPost(postId: number) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return {
      id: post.id,
      userId: post.userId,
      content: post.content,
      user: post.user,
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
    };
  }

  // Получить ленту постов от пользователей, на которых подписан
  async getFeed(userId: number) {
    // Проверяем существование пользователя
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Получаем ID пользователей, на которых подписан
    const follows = await this.prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });

    const followingIds = follows.map(follow => follow.followingId);

    // Если пользователь ни на кого не подписан, возвращаем пустой массив
    if (followingIds.length === 0) {
      return [];
    }

    // Получаем посты от пользователей, на которых подписан
    const posts = await this.prisma.post.findMany({
      where: {
        userId: {
          in: followingIds,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy: {
        id: 'desc', // Сначала новые посты
      },
    });

    return posts.map(post => ({
      id: post.id,
      userId: post.userId,
      content: post.content,
      user: post.user,
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
    }));
  }
}