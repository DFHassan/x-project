import { ChatService } from './chat.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { User } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';
export declare class ChatController {
    private readonly chatService;
    constructor(chatService: ChatService);
    create(createChatDto: CreateChatDto, user: User): Promise<import("../entities").Chat>;
    findAll(tenant: Tenant, user: User, userId?: string, limit?: string): Promise<import("../entities").Chat[]>;
    getChatStats(tenant: Tenant): Promise<any>;
    findOne(id: string, user: User): Promise<import("../entities").Chat>;
    remove(id: string, user: User): Promise<void>;
}
