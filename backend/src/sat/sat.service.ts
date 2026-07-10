import { Injectable } from '@nestjs/common';
import { AiService } from '../ai/ai.service';

@Injectable()
export class SatService {
  constructor(private readonly aiService: AiService) {}

  async generateQuestion(topic: string) {
    const prompt = `Génère une question de type SAT (QCM avec 4 choix) sur le sujet: ${topic}. Ne donne pas la réponse immédiatement.`;
    const question = await this.aiService.generateResponse(prompt);
    return { question };
  }

  async evaluateAnswer(question: string, studentAnswer: string) {
    const prompt = `Voici une question SAT: "${question}". L'étudiant a répondu: "${studentAnswer}". Cette réponse est-elle correcte ? Explique pourquoi en détail.`;
    const feedback = await this.aiService.generateResponse(prompt);
    return { feedback };
  }
}
