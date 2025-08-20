import { Controller, Get, Post, Body, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CurrentUser, CurrentTenant } from '../common/decorators/tenant.decorator';
import { User } from '../entities/user.entity';
import { Tenant } from '../entities/tenant.entity';

@Controller('chat')
@UseGuards(JwtAuthGuard, TenantGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  create(@Body() createChatDto: CreateChatDto, @CurrentUser() user: User) {
    return this.chatService.create(createChatDto, user);
  }

  @Get()
  findAll(
    @CurrentTenant() tenant: Tenant,
    @CurrentUser() user: User,
    @Query('userId') userId?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? parseInt(limit, 10) : 50;
    return this.chatService.findAll(tenant.id, userId, parsedLimit);
  }

  @Get('stats')
  getChatStats(@CurrentTenant() tenant: Tenant) {
    return this.chatService.getChatStats(tenant.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.chatService.findOne(id, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.chatService.remove(id, user);
  }
}