import { Test, TestingModule } from '@nestjs/testing';
import { EssayService } from './essay.service';
import { AiService } from '../ai/ai.service';

const mockAiService = { generateResponse: jest.fn() };

describe('EssayService', () => {
  let service: EssayService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EssayService,
        { provide: AiService, useValue: mockAiService },
      ],
    }).compile();
    service = module.get<EssayService>(EssayService);
    jest.clearAllMocks();
  });

  it('should evaluate an essay and return feedback', async () => {
    const essayText =
      'AI is transforming education by providing personalized learning experiences...';
    const mockFeedback =
      'Score: 8/10. Well-structured essay. Minor grammar issues.';
    mockAiService.generateResponse.mockResolvedValue(mockFeedback);

    const result = await service.evaluateEssay(essayText);

    expect(result).toHaveProperty('feedback', mockFeedback);
    expect(mockAiService.generateResponse).toHaveBeenCalledWith(
      expect.stringContaining(essayText),
    );
  });

  it('should throw if AI service fails', async () => {
    mockAiService.generateResponse.mockRejectedValue(new Error('AI error'));
    await expect(service.evaluateEssay('some text')).rejects.toThrow(
      'AI error',
    );
  });
});
