import { Test, TestingModule } from '@nestjs/testing';
import { SearchService } from './search.service';
import { AiService } from '../ai/ai.service';
import { EmbeddingService } from '../ai/embedding.service';

const mockAiService = { generateResponse: jest.fn() };
const mockEmbeddingService = { searchSimilarChunks: jest.fn() };

describe('SearchService', () => {
  let service: SearchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SearchService,
        { provide: AiService, useValue: mockAiService },
        { provide: EmbeddingService, useValue: mockEmbeddingService },
      ],
    }).compile();
    service = module.get<SearchService>(SearchService);
    jest.clearAllMocks();
  });

  it('should return search summary and document results', async () => {
    const mockChunks = [
      {
        documentId: 'doc-1',
        chunkText: 'MIT Computer Science program requires a GPA of 3.5',
        similarity: 0.92,
      },
      {
        documentId: 'doc-2',
        chunkText: 'Stanford admission deadline is January 15th',
        similarity: 0.87,
      },
    ];
    mockEmbeddingService.searchSimilarChunks.mockResolvedValue(mockChunks);
    mockAiService.generateResponse.mockResolvedValue(
      'Based on documents, MIT and Stanford have strong CS programs.',
    );

    const result = await service.searchUniversities(
      'top computer science programs',
    );

    expect(result).toHaveProperty('summary');
    expect(result).toHaveProperty('results');
    expect(result.results).toHaveLength(2);
    expect(result.results[0]).toHaveProperty('documentId', 'doc-1');
  });

  it('should return empty results when no documents match', async () => {
    mockEmbeddingService.searchSimilarChunks.mockResolvedValue([]);
    mockAiService.generateResponse.mockResolvedValue(
      'No matching documents found.',
    );

    const result = await service.searchUniversities(
      'very specific unknown topic',
    );
    expect(result.results).toHaveLength(0);
  });
});
