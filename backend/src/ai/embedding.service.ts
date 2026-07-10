import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AIProviderInterface } from './interfaces/ai-provider.interface';

@Injectable()
export class EmbeddingService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('AI_PROVIDER') private readonly aiProvider: AIProviderInterface,
  ) {}

  async generateAndStore(
    documentId: string,
    chunks: { text: string; page?: number; paragraph?: number }[],
  ) {
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const vector = await this.aiProvider.generateEmbeddings(chunk.text);

      // pgvector requires formatted string for insert '[1,2,3]'
      const vectorString = `[${vector.join(',')}]`;

      await this.prisma.$executeRaw`
        INSERT INTO "Embedding" ("id", "documentId", "chunkIndex", "chunkText", "page", "paragraph", "vector")
        VALUES (gen_random_uuid()::text, ${documentId}, ${i}, ${chunk.text}, ${chunk.page || null}, ${chunk.paragraph || null}, ${vectorString}::vector)
      `;
    }
  }

  async searchSimilarChunks(question: string, limit: number = 3) {
    const questionVector = await this.aiProvider.generateEmbeddings(question);
    const vectorString = `[${questionVector.join(',')}]`;

    // cosine distance <=>
    const results = await this.prisma.$queryRaw`
      SELECT e."id", e."documentId", d."name" as "documentName", e."chunkText", e."page", e."paragraph",
             1 - (e."vector" <=> ${vectorString}::vector) as similarity
      FROM "Embedding" e
      JOIN "Document" d ON d."id" = e."documentId"
      ORDER BY e."vector" <=> ${vectorString}::vector
      LIMIT ${limit}
    `;

    return results as any[];
  }
}
