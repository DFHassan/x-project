import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Chat } from '../entities/chat.entity';
import { User } from '../entities/user.entity';
import { CreateChatDto } from './dto/create-chat.dto';

@Injectable()
export class ChatService {
  private readonly langflowApiUrl: string;
  private readonly langflowApiKey: string;

  constructor(
    @InjectRepository(Chat)
    private chatRepository: Repository<Chat>,
    private configService: ConfigService,
  ) {
    this.langflowApiUrl = this.configService.get<string>('LANGFLOW_API_URL', 'http://localhost:7860');
    this.langflowApiKey = this.configService.get<string>('LANGFLOW_API_KEY', '');
  }

  async create(createChatDto: CreateChatDto, user: User): Promise<Chat> {
    const startTime = Date.now();

    try {
      // Call Langflow API to process the message
      const aiResponse = await this.processWithLangflow(createChatDto.userMessage, createChatDto.metadata);
      
      const processingTime = Date.now() - startTime;

      // Create chat record
      const chat = this.chatRepository.create({
        userMessage: createChatDto.userMessage,
        aiResponse: aiResponse.message,
        userId: user.id,
        tenantId: user.tenantId,
        metadata: {
          model: aiResponse.model || 'langflow',
          tokens: aiResponse.tokens || 0,
          processingTime,
          langflowSessionId: aiResponse.sessionId,
          ...createChatDto.metadata,
        },
      });

      return this.chatRepository.save(chat);
    } catch (error) {
      // If Langflow fails, still save the chat with an error response
      const chat = this.chatRepository.create({
        userMessage: createChatDto.userMessage,
        aiResponse: 'I apologize, but I encountered an error processing your request. Please try again later.',
        userId: user.id,
        tenantId: user.tenantId,
        metadata: {
          error: error.message,
          processingTime: Date.now() - startTime,
          ...createChatDto.metadata,
        },
      });

      return this.chatRepository.save(chat);
    }
  }

  private async processWithLangflow(message: string, metadata?: any): Promise<any> {
    try {
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (this.langflowApiKey) {
        headers['Authorization'] = `Bearer ${this.langflowApiKey}`;
      }

      // This is a generic Langflow API call - you'll need to adjust based on your specific Langflow setup
      const response = await axios.post(
        `${this.langflowApiUrl}/api/v1/run`,
        {
          input_value: message,
          input_type: 'chat',
          output_type: 'chat',
          tweaks: {
            // Add any specific tweaks for your Langflow configuration
          },
          session_id: metadata?.sessionId,
        },
        {
          headers,
          timeout: 30000, // 30 second timeout
        }
      );

      // Parse Langflow response - adjust based on your Langflow output format
      const langflowResult = response.data;
      
      return {
        message: langflowResult.outputs?.[0]?.outputs?.[0]?.results?.message?.text || 
                langflowResult.message || 
                'I received your message but couldn\'t generate a proper response.',
        model: langflowResult.model || 'langflow',
        tokens: langflowResult.tokens || 0,
        sessionId: langflowResult.session_id || metadata?.sessionId,
      };
    } catch (error) {
      console.error('Langflow API Error:', error.message);
      
      // Fallback response when Langflow is not available
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        return {
          message: `Hello! I received your message: "${message}". However, I'm currently unable to connect to the AI processing service. This is a fallback response to demonstrate the chat functionality.`,
          model: 'fallback',
          tokens: 0,
          sessionId: metadata?.sessionId || 'fallback-session',
        };
      }
      
      throw error;
    }
  }

  async findAll(tenantId: string, userId?: string, limit: number = 50): Promise<Chat[]> {
    const whereCondition: any = { tenantId };
    
    if (userId) {
      whereCondition.userId = userId;
    }

    return this.chatRepository.find({
      where: whereCondition,
      order: { createdAt: 'DESC' },
      take: limit,
      relations: ['user'],
      select: {
        id: true,
        userMessage: true,
        aiResponse: true,
        createdAt: true,
        metadata: true,
        user: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
    });
  }

  async findOne(id: string, user: User): Promise<Chat> {
    const chat = await this.chatRepository.findOne({
      where: { id },
      relations: ['user'],
      select: {
        id: true,
        userMessage: true,
        aiResponse: true,
        createdAt: true,
        metadata: true,
        tenantId: true,
        userId: true,
        user: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
    });

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    // Check if user has permission to view this chat
    if (chat.tenantId !== user.tenantId) {
      throw new NotFoundException('Chat not found');
    }

    return chat;
  }

  async remove(id: string, user: User): Promise<void> {
    const chat = await this.chatRepository.findOne({
      where: { id },
      select: ['id', 'userId', 'tenantId'],
    });

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    // Users can only delete their own chats
    if (chat.userId !== user.id || chat.tenantId !== user.tenantId) {
      throw new NotFoundException('Chat not found');
    }

    await this.chatRepository.remove(chat);
  }

  async getChatStats(tenantId: string): Promise<any> {
    const totalChats = await this.chatRepository.count({
      where: { tenantId },
    });

    const chatsToday = await this.chatRepository.count({
      where: {
        tenantId,
        createdAt: new Date(new Date().setHours(0, 0, 0, 0)) as any,
      },
    });

    const avgProcessingTime = await this.chatRepository
      .createQueryBuilder('chat')
      .select('AVG(CAST(JSON_EXTRACT(chat.metadata, "$.processingTime") AS UNSIGNED))', 'avgTime')
      .where('chat.tenantId = :tenantId', { tenantId })
      .andWhere('JSON_EXTRACT(chat.metadata, "$.processingTime") IS NOT NULL')
      .getRawOne();

    return {
      totalChats,
      chatsToday,
      avgProcessingTime: Math.round(avgProcessingTime?.avgTime || 0),
    };
  }
}