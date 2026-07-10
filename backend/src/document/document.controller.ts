import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentService } from './document.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';

@ApiTags('documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('documents')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Get()
  @Roles(Role.UNIVERSITY_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'List all documents for the university admin' })
  async listDocuments(@Req() req: any) {
    return this.documentService.findAll(req.user.id, req.user.role);
  }

  @Get('stats')
  @Roles(Role.UNIVERSITY_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'Get document statistics and RAG status' })
  async getStats(@Req() req: any) {
    return this.documentService.getStats(req.user.id, req.user.role);
  }

  @Get(':id')
  @Roles(Role.UNIVERSITY_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'Get a document by ID with its content and chunks' })
  async getDocument(@Param('id') id: string) {
    return this.documentService.findOne(id);
  }

  @Delete(':id')
  @Roles(Role.UNIVERSITY_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'Delete a document by ID' })
  async deleteDocument(@Param('id') id: string, @Req() req: any) {
    return this.documentService.remove(id);
  }

  @Post('upload')
  @Roles(Role.UNIVERSITY_ADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'Upload a university document (PDF)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    if (!file || file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Only PDF files are allowed');
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new BadRequestException('PDF file must be 10MB or smaller');
    }
    return this.documentService.processAndUploadDocument(file, req.user.id);
  }
}
