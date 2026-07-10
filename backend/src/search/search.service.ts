import { Injectable } from '@nestjs/common';
import { AiService } from '../ai/ai.service';
import { EmbeddingService } from '../ai/embedding.service';

@Injectable()
export class SearchService {
  constructor(
    private readonly aiService: AiService,
    private readonly embeddingService: EmbeddingService,
  ) {}

  async searchUniversities(query: string) {
    // 1. Semantic search in documents to find matching programs/rules
    const similarChunks = await this.embeddingService.searchSimilarChunks(
      query,
      5,
    );
    const context = similarChunks.map((c) => c.chunkText).join('\n\n');

    // 2. Synthesize results with AI
    const systemPrompt =
      "Tu es un conseiller d'orientation universitaire. Synthétise les informations issues de la base de données de documents pour répondre à la recherche de l'étudiant.";
    const summary = await this.aiService.generateResponse(
      query,
      systemPrompt + '\n\nContexte:\n' + context,
    );

    return {
      summary,
      results: similarChunks.map((c) => ({
        documentId: c.documentId,
        documentName: c.documentName,
        match: c.similarity,
      })),
    };
  }
}
