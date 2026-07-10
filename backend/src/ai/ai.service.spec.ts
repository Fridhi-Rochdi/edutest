import { Test, TestingModule } from '@nestjs/testing';
import { AiService } from './ai.service';

describe('AiService', () => {
  let service: AiService;
  const mockAiProvider = {
    generateText: jest.fn(),
    generateEmbeddings: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        { provide: 'AI_PROVIDER', useValue: mockAiProvider },
      ],
    }).compile();
    service = module.get<AiService>(AiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should call generateText through generateResponse', async () => {
    mockAiProvider.generateText.mockResolvedValue('AI Response');
    const result = await service.generateResponse('test prompt');
    expect(result).toBe('AI Response');
    expect(mockAiProvider.generateText).toHaveBeenCalled();
  });
});
