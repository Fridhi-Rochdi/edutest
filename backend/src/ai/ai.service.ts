import { Injectable, Inject } from '@nestjs/common';
import { AIProviderInterface } from './interfaces/ai-provider.interface';

@Injectable()
export class AiService {
  constructor(
    @Inject('AI_PROVIDER') private readonly aiProvider: AIProviderInterface,
  ) {}

  async generateResponse(prompt: string, context?: string): Promise<string> {
    let systemPrompt =
      'Tu es un assistant IA universitaire très utile et précis.';
    if (context) {
      systemPrompt += `\n\nVoici le contexte issu des documents officiels de l'université:\n${context}\n\nRéponds uniquement en te basant sur ce contexte. Si la réponse n'y est pas, dis-le.`;
    }

    return this.aiProvider.generateText(prompt, systemPrompt);
  }
}
