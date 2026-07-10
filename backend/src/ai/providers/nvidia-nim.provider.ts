import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AIProviderInterface } from '../interfaces/ai-provider.interface';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class NvidiaNimProvider implements AIProviderInterface {
  private readonly apiKey = process.env.NVIDIA_API_KEY;
  private readonly baseUrl =
    process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1';
  private readonly llmModel =
    process.env.NVIDIA_LLM_MODEL || 'meta/llama-3.1-8b-instruct';
  private readonly embedModel =
    process.env.NVIDIA_EMBEDDING_MODEL || 'nvidia/nv-embedqa-e5-v5';

  constructor(private readonly httpService: HttpService) {}

  async generateText(prompt: string, systemPrompt?: string): Promise<string> {
    try {
      const messages: { role: string; content: string }[] = [];
      if (systemPrompt) {
        messages.push({ role: 'system', content: systemPrompt });
      }
      messages.push({ role: 'user', content: prompt });

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/chat/completions`,
          {
            model: this.llmModel,
            messages,
            temperature: 0.2,
            max_tokens: 1024,
          },
          {
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
            },
          },
        ),
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error(
        'NVIDIA NIM Text Generation Error:',
        error.response?.data || error.message,
      );
      throw new InternalServerErrorException(
        'Failed to generate text from AI Provider',
      );
    }
  }

  async generateEmbeddings(text: string): Promise<number[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/embeddings`,
          {
            input: [text],
            model: this.embedModel,
            input_type: 'query',
          },
          {
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
            },
          },
        ),
      );

      return response.data.data[0].embedding;
    } catch (error) {
      console.error(
        'NVIDIA NIM Embedding Error:',
        error.response?.data || error.message,
      );
      throw new InternalServerErrorException(
        'Failed to generate embeddings from AI Provider',
      );
    }
  }
}
