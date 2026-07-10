import {
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MinioService } from '../document/minio.service';
import { AiService } from '../ai/ai.service';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PDFParse } = require('pdf-parse');

@Injectable()
export class TranscriptService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly minioService: MinioService,
    private readonly aiService: AiService,
  ) {}

  async analyzeTranscript(file: Express.Multer.File, userId: string) {
    try {
      const student = await this.prisma.student.findFirst({
        where: { userId },
      });

      if (!student) {
        throw new NotFoundException(
          'Student profile not found for current user',
        );
      }

      // 1. Upload
      const filePath = await this.minioService.uploadFile(file);

      // 2. Extract Text
      const parser = new PDFParse({ data: file.buffer });
      const pdfData = await parser.getText();
      await parser.destroy();
      const text = pdfData.text;

      // 3. AI Analysis (Extract JSON)
      const prompt = `Voici une transcription / relevé de notes universitaire. Extraie les informations suivantes au format JSON exact, sans aucun autre texte:
{
  "student": {
    "name": "string",
    "university": "string"
  },
  "gpa": number,
  "courses": [
    {
      "name": "string",
      "grade": "string",
      "credits": "string"
    }
  ]
}

Texte:
${text.substring(0, 4000)} // Limite pour éviter de dépasser le contexte
`;
      const aiResponse = await this.aiService.generateResponse(prompt);

      let jsonResult;
      try {
        // Extract JSON if model added some conversational text
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        jsonResult = JSON.parse(jsonMatch ? jsonMatch[0] : aiResponse);
      } catch (e) {
        throw new Error('Failed to parse AI response into JSON');
      }

      // 4. Save to DB
      const transcript = await this.prisma.transcript.create({
        data: {
          studentId: student.id,
          filePath,
          gpa: jsonResult.gpa,
          jsonResult,
        },
      });

      return transcript;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      console.error('Transcript error:', error);
      throw new InternalServerErrorException('Failed to analyze transcript');
    }
  }
}
