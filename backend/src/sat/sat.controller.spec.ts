import { Test, TestingModule } from '@nestjs/testing';
import { SatController } from './sat.controller';
import { SatService } from './sat.service';

describe('SatController', () => {
  let controller: SatController;
  const mockSatService = {
    generateQuestion: jest.fn(),
    evaluateAnswer: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SatController],
      providers: [{ provide: SatService, useValue: mockSatService }],
    }).compile();
    controller = module.get<SatController>(SatController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
