import { Test, TestingModule } from '@nestjs/testing';
import { ChatService } from './chat.service';
import { PrismaService } from '../prisma/prisma.service';
import { EmbeddingService } from '../ai/embedding.service';
import { AiService } from '../ai/ai.service';

const mockEmbeddingService = { searchSimilarChunks: jest.fn() };
const mockAiService = { generateResponse: jest.fn() };
const mockPrismaService = {
  conversation: { create: jest.fn() },
  message: { create: jest.fn() },
};

describe('ChatService', () => {
  let service: ChatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: EmbeddingService, useValue: mockEmbeddingService },
        { provide: AiService, useValue: mockAiService },
      ],
    }).compile();
    service = module.get<ChatService>(ChatService);
    jest.clearAllMocks();
  });

  it('should return an answer with sources and create conversation', async () => {
    mockEmbeddingService.searchSimilarChunks.mockResolvedValue([
      {
        documentId: 'doc-1',
        chunkText: 'Admission fees are $500.',
        page: 1,
        paragraph: 2,
        similarity: 0.95,
      },
    ]);
    mockAiService.generateResponse.mockResolvedValue(
      'The admission fees are $500.',
    );
    mockPrismaService.conversation.create.mockResolvedValue({ id: 'conv-1' });
    mockPrismaService.message.create.mockResolvedValue({});

    const result = await service.chat('user-1', 'What are the admission fees?');

    expect(result).toHaveProperty('answer', 'The admission fees are $500.');
    expect(result).toHaveProperty('sources');
    expect(result.sources[0]).toHaveProperty('documentId', 'doc-1');
    expect(result).toHaveProperty('conversationId', 'conv-1');
  });

  it('should reuse existing conversationId when provided', async () => {
    mockEmbeddingService.searchSimilarChunks.mockResolvedValue([]);
    mockAiService.generateResponse.mockResolvedValue('Answer here');
    mockPrismaService.message.create.mockResolvedValue({});

    const result = await service.chat(
      'user-1',
      'Follow-up question',
      'existing-conv-id',
    );

    expect(result.conversationId).toBe('existing-conv-id');
    expect(mockPrismaService.conversation.create).not.toHaveBeenCalled();
  });
});
