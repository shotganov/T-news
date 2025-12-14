export class PostResponseDto {
  id: number;
  userId: number;
  content: string;
  likesCount: number;
  commentsCount: number;
  user?: {
    id: number;
    username: string;
    avatar: string | null;
  };
}