import { Test, TestingModule } from '@nestjs/testing';
import { TutorService } from './tutor.service';
import { AiService } from '../ai/ai.service';

const mockAiService = { generateResponse: jest.fn() };

describe('TutorService', () => {
  let service: TutorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TutorService,
        { provide: AiService, useValue: mockAiService },
      ],
    }).compile();
    service = module.get<TutorService>(TutorService);
    jest.clearAllMocks();
  });

  it('should answer a student question with explanation', async () => {
    const mockAnswer = 'The Pythagorean theorem states that a² + b² = c²...';
    mockAiService.generateResponse.mockResolvedValue(mockAnswer);

    const result = await service.askTutor('Explain the Pythagorean theorem');

    expect(result).toHaveProperty('answer', mockAnswer);
    expect(mockAiService.generateResponse).toHaveBeenCalledWith(
      'Explain the Pythagorean theorem',
      expect.stringContaining('tuteur'),
    );
  });
});
