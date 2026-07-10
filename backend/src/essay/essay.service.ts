import { Injectable } from '@nestjs/common';
import { AiService } from '../ai/ai.service';

@Injectable()
export class EssayService {
  constructor(private readonly aiService: AiService) {}

  async evaluateEssay(essayText: string) {
    const prompt = `Voici une dissertation d'un étudiant. Évalue-la sur 10, corrige les fautes et donne un feedback constructif.\n\nDissertation:\n${essayText}`;
    const feedback = await this.aiService.generateResponse(prompt);
    return { feedback };
  }
}
