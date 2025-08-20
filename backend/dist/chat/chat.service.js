"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const config_1 = require("@nestjs/config");
const axios_1 = __importDefault(require("axios"));
const chat_entity_1 = require("../entities/chat.entity");
let ChatService = class ChatService {
    chatRepository;
    configService;
    langflowApiUrl;
    langflowApiKey;
    constructor(chatRepository, configService) {
        this.chatRepository = chatRepository;
        this.configService = configService;
        this.langflowApiUrl = this.configService.get('LANGFLOW_API_URL', 'http://localhost:7860');
        this.langflowApiKey = this.configService.get('LANGFLOW_API_KEY', '');
    }
    async create(createChatDto, user) {
        const startTime = Date.now();
        try {
            const aiResponse = await this.processWithLangflow(createChatDto.userMessage, createChatDto.metadata);
            const processingTime = Date.now() - startTime;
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
        }
        catch (error) {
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
    async processWithLangflow(message, metadata) {
        try {
            const headers = {
                'Content-Type': 'application/json',
            };
            if (this.langflowApiKey) {
                headers['Authorization'] = `Bearer ${this.langflowApiKey}`;
            }
            const response = await axios_1.default.post(`${this.langflowApiUrl}/api/v1/run`, {
                input_value: message,
                input_type: 'chat',
                output_type: 'chat',
                tweaks: {},
                session_id: metadata?.sessionId,
            }, {
                headers,
                timeout: 30000,
            });
            const langflowResult = response.data;
            return {
                message: langflowResult.outputs?.[0]?.outputs?.[0]?.results?.message?.text ||
                    langflowResult.message ||
                    'I received your message but couldn\'t generate a proper response.',
                model: langflowResult.model || 'langflow',
                tokens: langflowResult.tokens || 0,
                sessionId: langflowResult.session_id || metadata?.sessionId,
            };
        }
        catch (error) {
            console.error('Langflow API Error:', error.message);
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
    async findAll(tenantId, userId, limit = 50) {
        const whereCondition = { tenantId };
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
    async findOne(id, user) {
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
            throw new common_1.NotFoundException('Chat not found');
        }
        if (chat.tenantId !== user.tenantId) {
            throw new common_1.NotFoundException('Chat not found');
        }
        return chat;
    }
    async remove(id, user) {
        const chat = await this.chatRepository.findOne({
            where: { id },
            select: ['id', 'userId', 'tenantId'],
        });
        if (!chat) {
            throw new common_1.NotFoundException('Chat not found');
        }
        if (chat.userId !== user.id || chat.tenantId !== user.tenantId) {
            throw new common_1.NotFoundException('Chat not found');
        }
        await this.chatRepository.remove(chat);
    }
    async getChatStats(tenantId) {
        const totalChats = await this.chatRepository.count({
            where: { tenantId },
        });
        const chatsToday = await this.chatRepository.count({
            where: {
                tenantId,
                createdAt: new Date(new Date().setHours(0, 0, 0, 0)),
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
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(chat_entity_1.Chat)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        config_1.ConfigService])
], ChatService);
//# sourceMappingURL=chat.service.js.map