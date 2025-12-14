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
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  // Получить все комментарии поста
  @Get('posts/:postId/comments')
  getPostComments(@Param('postId', ParseIntPipe) postId: number) {
    return this.commentsService.getPostComments(postId);
  }

  // Создать комментарий
  @Post('posts/:postId/comments')
  @HttpCode(HttpStatus.CREATED)
  createComment(
    @Param('postId', ParseIntPipe) postId: number,
    @Body() createCommentDto: CreateCommentDto,
  ) {
    return this.commentsService.createComment(postId, createCommentDto);
  }

  // Удалить комментарий
  @Delete('comments/:commentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteComment(
    @Param('commentId', ParseIntPipe) commentId: number,
    @Body('userId', ParseIntPipe) userId: number,
  ) {
    return this.commentsService.deleteComment(commentId, userId);
  }

  // Получить комментарий по ID (опционально)
  @Get('comments/:commentId')
  getComment(@Param('commentId', ParseIntPipe) commentId: number) {
    return this.commentsService.getComment(commentId);
  }
}