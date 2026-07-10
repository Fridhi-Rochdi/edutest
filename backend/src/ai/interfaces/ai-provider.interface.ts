export interface AIProviderInterface {
  generateText(prompt: string, systemPrompt?: string): Promise<string>;
  generateEmbeddings(text: string): Promise<number[]>;
}
