import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from './minio.service';
import { EmbeddingService } from '../ai/embedding.service';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PDFParse } = require('pdf-parse');

@Injectable()
export class DocumentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly minioService: MinioService,
    private readonly embeddingService: EmbeddingService,
  ) {}

  async processAndUploadDocument(file: Express.Multer.File, userId: string) {
    try {
      // 1. Upload to MinIO
      const filePath = await this.minioService.uploadFile(file);

      // 2. Extract text from PDF
      const parser = new PDFParse({ data: file.buffer });
      const pdfData = await parser.getText();
      await parser.destroy();
      const text = this.cleanText(pdfData.text);

      // 3. Save Document to DB
      const document = await this.prisma.document.create({
        data: {
          name: file.originalname,
          path: filePath,
          content: text,
          uploadedById: userId,
        },
      });

      // 4. Chunking (max 512 tokens ≈ ~400 chars for this model)
      const chunks = this.chunkText(text, 350, 50);

      // 5. Generate and store embeddings
      await this.embeddingService.generateAndStore(document.id, chunks);

      return {
        message: 'Document uploaded and processed successfully',
        documentId: document.id,
      };
    } catch (error) {
      console.error('Document processing error:', error);
      throw new InternalServerErrorException('Failed to process document');
    }
  }

  async findAll(userId: string, role: string) {
    const where = role === 'ADMIN' ? {} : { uploadedById: userId };
    return this.prisma.document.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        path: true,
        createdAt: true,
        uploadedBy: { select: { id: true, email: true } },
        _count: { select: { embeddings: true } },
      },
    });
  }

  async getStats(userId: string, role: string) {
    const where = role === 'ADMIN' ? {} : { uploadedById: userId };
    
    const embeddingWhere = role === 'ADMIN' ? {} : { document: { uploadedById: userId } };

    const [documentCount, totalEmbeddings] = await Promise.all([
      this.prisma.document.count({ where }),
      this.prisma.embedding.count({ where: embeddingWhere }),
    ]);

    const ragStatus = documentCount > 0 && totalEmbeddings > 0 ? 'Ready' : 'Not Ready';

    return {
      documentCount,
      totalEmbeddings,
      ragStatus,
    };
  }

  async findOne(id: string) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        path: true,
        content: true,
        createdAt: true,
        uploadedBy: { select: { id: true, email: true } },
        embeddings: {
          orderBy: { chunkIndex: 'asc' },
          select: {
            id: true,
            chunkIndex: true,
            chunkText: true,
            page: true,
            paragraph: true,
          },
        },
        _count: { select: { embeddings: true } },
      },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    return document;
  }

  async remove(id: string) {
    const document = await this.prisma.document.findUnique({ where: { id } });
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    // 1. Delete embeddings from DB
    await this.prisma.embedding.deleteMany({ where: { documentId: id } });

    // 2. Delete file from MinIO
    await this.minioService.deleteFile(document.path);

    // 3. Delete document record from DB
    await this.prisma.document.delete({ where: { id } });

    return { message: 'Document deleted successfully', documentId: id };
  }

  private cleanText(text: string): string {
    return text.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
  }

  private chunkText(text: string, chunkSize: number, overlap: number) {
    const chunks: { text: string; page: number; paragraph: number }[] = [];
    let i = 0;
    let paragraph = 1;
    while (i < text.length) {
      chunks.push({
        text: text.slice(i, i + chunkSize),
        page: 1,
        paragraph,
      });
      i += chunkSize - overlap;
      paragraph += 1;
    }
    return chunks;
  }
}
