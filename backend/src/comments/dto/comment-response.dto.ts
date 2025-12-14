export class CommentResponseDto {
  id: number;
  postId: number;
  userId: number;
  content: string;
  user: {
    id: number;
    username: string;
    avatar: string | null;
  };
}