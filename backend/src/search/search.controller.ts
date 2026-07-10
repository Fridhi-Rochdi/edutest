import {
  Controller,
  Get,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { SearchService } from './search.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('search')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Semantic search across university documents' })
  @ApiResponse({ status: 200, description: 'Search results returned' })
  @ApiQuery({
    name: 'q',
    required: true,
    description: 'The search query string',
  })
  search(@Query('q') query: string) {
    if (!query) {
      return { summary: 'Please provide a search query.', results: [] };
    }
    return this.searchService.searchUniversities(query);
  }
}
