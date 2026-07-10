// Mock pdf-parse BEFORE any imports (Jest hoists this)
jest.mock('pdf-parse', () =>
  jest.fn().mockResolvedValue({ text: 'Student: John Doe, GPA: 3.8, Math A' }),
);

// Mock minio BEFORE any imports
jest.mock('minio', () => ({
  Client: jest.fn().mockImplementation(() => ({
    bucketExists: jest.fn().mockResolvedValue(true),
    putObject: jest.fn().mockResolvedValue({}),
  })),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { TranscriptService } from './transcript.service';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../document/minio.service';
import { AiService } from '../ai/ai.service';
import { InternalServerErrorException } from '@nestjs/common';

const mockMinioService = { uploadFile: jest.fn() };
const mockAiService = { generateResponse: jest.fn() };
const mockPrismaService = {
  student: { findFirst: jest.fn() },
  transcript: { create: jest.fn() },
};

describe('TranscriptService', () => {
  let service: TranscriptService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TranscriptService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: MinioService, useValue: mockMinioService },
        { provide: AiService, useValue: mockAiService },
      ],
    }).compile();
    service = module.get<TranscriptService>(TranscriptService);
    jest.clearAllMocks();
  });

  it('should analyze transcript and return structured JSON', async () => {
    const mockFile = {
      buffer: Buffer.from('pdf'),
      originalname: 'transcript.pdf',
    } as any;

    mockPrismaService.student.findFirst.mockResolvedValue({
      id: 'student-id',
      userId: 'user-id',
    });
    mockMinioService.uploadFile.mockResolvedValue('path/transcript.pdf');
    mockAiService.generateResponse.mockResolvedValue(
      JSON.stringify({
        student: { name: 'John Doe', university: 'MIT' },
        gpa: 3.8,
        courses: [{ name: 'Math', grade: 'A', credits: '3' }],
      }),
    );
    mockPrismaService.transcript.create.mockResolvedValue({
      id: 'transcript-id',
      gpa: 3.8,
      jsonResult: { student: { name: 'John Doe' }, gpa: 3.8, courses: [] },
    });

    // Re-setup the pdfParse mock after clearAllMocks
    const pdfParse = require('pdf-parse');
    pdfParse.mockResolvedValue({ text: 'Student: John Doe, GPA: 3.8, Math A' });

    const result = await service.analyzeTranscript(mockFile, 'user-id');
    expect(result).toHaveProperty('id', 'transcript-id');
    expect(result).toHaveProperty('gpa', 3.8);
  });

  it('should throw InternalServerErrorException on AI JSON parse failure', async () => {
    const mockFile = {
      buffer: Buffer.from('pdf'),
      originalname: 'transcript.pdf',
    } as any;
    mockPrismaService.student.findFirst.mockResolvedValue({
      id: 'student-id',
      userId: 'user-id',
    });
    mockMinioService.uploadFile.mockResolvedValue('path/transcript.pdf');
    mockAiService.generateResponse.mockResolvedValue(
      'This is not valid JSON at all!!!',
    );

    const pdfParse = require('pdf-parse');
    pdfParse.mockResolvedValue({ text: 'some text' });

    await expect(
      service.analyzeTranscript(mockFile, 'student-id'),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
