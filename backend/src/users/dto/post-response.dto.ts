export class PostResponseDto {
  id: number;
  content: string;
  userId: number;
  createdAt?: Date;
  updatedAt?: Date;
  
  // Статистика (опционально)
  commentsCount?: number;
  likesCount?: number;
}