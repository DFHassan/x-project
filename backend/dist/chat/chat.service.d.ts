import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Chat } from '../entities/chat.entity';
import { User } from '../entities/user.entity';
import { CreateChatDto } from './dto/create-chat.dto';
export declare class ChatService {
    private chatRepository;
    private configService;
    private readonly langflowApiUrl;
    private readonly langflowApiKey;
    constructor(chatRepository: Repository<Chat>, configService: ConfigService);
    create(createChatDto: CreateChatDto, user: User): Promise<Chat>;
    private processWithLangflow;
    findAll(tenantId: string, userId?: string, limit?: number): Promise<Chat[]>;
    findOne(id: string, user: User): Promise<Chat>;
    remove(id: string, user: User): Promise<void>;
    getChatStats(tenantId: string): Promise<any>;
}
