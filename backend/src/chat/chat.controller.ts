import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChatDto } from './dto/chat.dto';

@ApiTags('chat')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  @ApiOperation({ summary: 'Chat with university documents (RAG)' })
  async chat(@Body() chatDto: ChatDto, @Req() req: any) {
    return this.chatService.chat(
      req.user.id,
      chatDto.question,
      chatDto.conversationId,
    );
  }

  @Get('conversations')
  @ApiOperation({ summary: 'List current user conversations' })
  async conversations(@Req() req: any) {
    return this.chatService.listConversations(req.user.id);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get one conversation with messages' })
  async conversation(@Param('id') id: string, @Req() req: any) {
    return this.chatService.getConversation(req.user.id, id);
  }
}
