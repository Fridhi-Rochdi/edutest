import { Test, TestingModule } from '@nestjs/testing';
import { SatService } from './sat.service';
import { AiService } from '../ai/ai.service';

const mockAiService = { generateResponse: jest.fn() };

describe('SatService', () => {
  let service: SatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SatService, { provide: AiService, useValue: mockAiService }],
    }).compile();
    service = module.get<SatService>(SatService);
    jest.clearAllMocks();
  });

  describe('generateQuestion', () => {
    it('should generate a SAT question for a given topic', async () => {
      const mockQuestion =
        'What is the value of x if 2x + 4 = 12? A) 2 B) 4 C) 6 D) 8';
      mockAiService.generateResponse.mockResolvedValue(mockQuestion);

      const result = await service.generateQuestion('Algebra');

      expect(result).toHaveProperty('question', mockQuestion);
      expect(mockAiService.generateResponse).toHaveBeenCalledWith(
        expect.stringContaining('Algebra'),
      );
    });
  });

  describe('evaluateAnswer', () => {
    it('should evaluate a student answer and provide feedback', async () => {
      const mockFeedback =
        'Correct! x = 4. The correct method is to subtract 4 from both sides.';
      mockAiService.generateResponse.mockResolvedValue(mockFeedback);

      const result = await service.evaluateAnswer(
        'What is x if 2x+4=12?',
        'B) 4',
      );

      expect(result).toHaveProperty('feedback', mockFeedback);
    });
  });
});
