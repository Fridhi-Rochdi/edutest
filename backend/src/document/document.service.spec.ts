// Mock pdf-parse BEFORE any imports (Jest hoists this)
jest.mock('pdf-parse', () =>
  jest
    .fn()
    .mockResolvedValue({ text: 'Admission fees are $500 per semester.' }),
);

// Mock minio BEFORE any imports
jest.mock('minio', () => ({
  Client: jest.fn().mockImplementation(() => ({
    bucketExists: jest.fn().mockResolvedValue(true),
    putObject: jest.fn().mockResolvedValue({}),
  })),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { DocumentService } from './document.service';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from './minio.service';
import { EmbeddingService } from '../ai/embedding.service';
import { InternalServerErrorException } from '@nestjs/common';

const mockMinioService = { uploadFile: jest.fn() };
const mockEmbeddingService = { generateAndStore: jest.fn() };
const mockPrismaService = { document: { create: jest.fn() } };

describe('DocumentService', () => {
  let service: DocumentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: MinioService, useValue: mockMinioService },
        { provide: EmbeddingService, useValue: mockEmbeddingService },
      ],
    }).compile();
    service = module.get<DocumentService>(DocumentService);
    jest.clearAllMocks();
  });

  it('should upload, extract text, chunk, and embed a PDF document', async () => {
    const mockFile = {
      buffer: Buffer.from('pdf content'),
      originalname: 'admission.pdf',
    } as any;

    const pdfParse = require('pdf-parse');
    pdfParse.mockResolvedValue({
      text: 'Admission fees are $500 per semester. Requirements include a GPA of 3.0.',
    });

    mockMinioService.uploadFile.mockResolvedValue('documents/admission.pdf');
    mockPrismaService.document.create.mockResolvedValue({
      id: 'doc-123',
      name: 'admission.pdf',
    });
    mockEmbeddingService.generateAndStore.mockResolvedValue(undefined);

    const result = await service.processAndUploadDocument(mockFile, 'user-1');

    expect(result).toHaveProperty(
      'message',
      'Document uploaded and processed successfully',
    );
    expect(result).toHaveProperty('documentId', 'doc-123');
    expect(mockMinioService.uploadFile).toHaveBeenCalledWith(mockFile);
    expect(mockEmbeddingService.generateAndStore).toHaveBeenCalled();
  });

  it('should throw InternalServerErrorException if upload fails', async () => {
    const mockFile = {
      buffer: Buffer.from('pdf'),
      originalname: 'test.pdf',
    } as any;
    mockMinioService.uploadFile.mockRejectedValue(new Error('MinIO is down'));

    await expect(
      service.processAndUploadDocument(mockFile, 'user-1'),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
