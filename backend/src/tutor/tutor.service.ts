import { Injectable } from '@nestjs/common';
import { AiService } from '../ai/ai.service';

@Injectable()
export class TutorService {
  constructor(private readonly aiService: AiService) {}

  async askTutor(question: string) {
    const systemPrompt =
      'Tu es un tuteur IA personnalisé pour un étudiant. Aide-le à comprendre ses cours de manière pédagogique. Ne donne pas juste la réponse, explique le raisonnement.';
    const answer = await this.aiService.generateResponse(
      question,
      systemPrompt,
    );
    return { answer };
  }
}
