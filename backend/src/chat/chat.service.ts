import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmbeddingService } from '../ai/embedding.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly embeddingService: EmbeddingService,
    private readonly aiService: AiService,
  ) {}

  async chat(userId: string, question: string, conversationId?: string) {
    try {
      // 1. Semantic Search
      const similarChunks = await this.embeddingService.searchSimilarChunks(
        question,
        3,
      );

      const context = similarChunks.map((c) => c.chunkText).join('\n\n');

      const sources = similarChunks.map((c) => ({
        documentId: c.documentId,
        documentName: c.documentName,
        page: c.page,
        paragraph: c.paragraph,
        similarity: c.similarity,
      }));

      // 2. Generate Answer
      const answer = await this.aiService.generateResponse(question, context);

      // 3. Save Conversation & Messages
      let convId = conversationId;
      if (!convId) {
        const newConv = await this.prisma.conversation.create({
          data: {
            userId,
            title: question.substring(0, 50),
          },
        });
        convId = newConv.id;
      }

      await this.prisma.message.create({
        data: {
          conversationId: convId,
          role: 'USER',
          content: question,
        },
      });

      await this.prisma.message.create({
        data: {
          conversationId: convId,
          role: 'ASSISTANT',
          content: answer,
          sources: sources as any,
        },
      });

      return {
        answer,
        sources,
        conversationId: convId,
      };
    } catch (error) {
      console.error('Chat Service error:', error);
      throw new InternalServerErrorException('Failed to process chat');
    }
  }

  async listConversations(userId: string) {
    return this.prisma.conversation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  async getConversation(userId: string, conversationId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }
    if (conversation.userId !== userId) {
      throw new ForbiddenException('You cannot access this conversation');
    }
    return conversation;
  }
}
