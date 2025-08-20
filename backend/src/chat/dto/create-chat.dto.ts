import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class CreateChatDto {
  @IsString()
  @IsNotEmpty()
  userMessage: string;

  @IsObject()
  @IsOptional()
  metadata?: {
    sessionId?: string;
    context?: any;
  };
}