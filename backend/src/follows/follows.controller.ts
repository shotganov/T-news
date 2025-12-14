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
import { FollowsService } from './follows.service';
import { FollowActionDto } from './dto/follow-action.dto';

@Controller('users')
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  // Подписаться на пользователя
  @Post(':userId/follow')
  @HttpCode(HttpStatus.CREATED)
  followUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() followActionDto: FollowActionDto,
  ) {
    return this.followsService.followUser(userId, followActionDto);
  }

  // Отписаться от пользователя
  @Delete(':userId/follow')
  @HttpCode(HttpStatus.NO_CONTENT)
  unfollowUser(
    @Param('userId', ParseIntPipe) userId: number,
    @Body('followerId', ParseIntPipe) followerId: number,
  ) {
    return this.followsService.unfollowUser(userId, followerId);
  }

  // Получить список подписок (на кого подписан)
  @Get(':userId/following')
  getFollowing(@Param('userId', ParseIntPipe) userId: number) {
    return this.followsService.getFollowing(userId);
  }

}