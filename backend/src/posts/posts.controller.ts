import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Query,
  DefaultValuePipe,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';

@Controller()
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  // Получить все посты пользователя
  @Get('users/:userId/posts')
  getUserPosts(@Param('userId', ParseIntPipe) userId: number) {
    return this.postsService.getUserPosts(userId);
  }

  // Создать пост
  @Post('users/:userId/posts')
  createPost(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() createPostDto: CreatePostDto,
  ) {
    return this.postsService.createPost(userId, createPostDto);
  }

  // Удалить пост
  @Delete('posts/:postId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deletePost(
    @Param('postId', ParseIntPipe) postId: number,
    @Body('userId', ParseIntPipe) userId: number,
  ) {
    return this.postsService.deletePost(postId, userId);
  }

  // Лайкнуть пост
  @Post('posts/:postId/likes')
  @HttpCode(HttpStatus.CREATED)
  likePost(
    @Param('postId', ParseIntPipe) postId: number,
    @Body('userId', ParseIntPipe) userId: number,
  ) {
    return this.postsService.likePost(postId, userId);
  }

  // Убрать лайк
  @Delete('posts/:postId/likes')
  @HttpCode(HttpStatus.NO_CONTENT)
  unlikePost(
    @Param('postId', ParseIntPipe) postId: number,
    @Body('userId', ParseIntPipe) userId: number,
  ) {
    return this.postsService.unlikePost(postId, userId);
  }

  // Получить информацию о посте (опционально)
  @Get('posts/:postId')
  getPost(@Param('postId', ParseIntPipe) postId: number) {
    return this.postsService.getPost(postId);
  }

  @Get('feed')
  getFeed(@Query('userId', ParseIntPipe) userId: number) {
    return this.postsService.getFeed(userId);
  }
}