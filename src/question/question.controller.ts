import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { Question } from './entities/question.entity';
import { QuestionService } from './question.service';

@ApiTags('Questions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('questions')
export class QuestionController {
  constructor(private readonly questionService: QuestionService) {}

  @Post()
  @ApiOperation({ summary: 'Create a question' })
  @ApiResponse({ status: 201, description: 'Question created', type: Question })
  @ApiBody({ type: CreateQuestionDto })
  async create(@Body() createDto: CreateQuestionDto, @Request() req) {
    return this.questionService.create({
      ...createDto,
      user_id: req.user.userId,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all questions for the current user' })
  @ApiResponse({ status: 200, description: 'List of questions', type: [Question] })
  async findAll(@Request() req) {
    return this.questionService.findAll(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a question by id' })
  @ApiResponse({ status: 200, description: 'Question found', type: Question })
  @ApiParam({ name: 'id', description: 'UUID of the question' })
  async findOne(@Param('id') id: string) {
    return this.questionService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a question by id' })
  @ApiResponse({ status: 200, description: 'Question updated', type: Question })
  @ApiParam({ name: 'id', description: 'UUID of the question' })
  @ApiBody({ type: UpdateQuestionDto })
  async update(@Param('id') id: string, @Body() updateDto: UpdateQuestionDto) {
    return this.questionService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a question by id' })
  @ApiResponse({ status: 200, description: 'Question deleted' })
  @ApiParam({ name: 'id', description: 'UUID of the question' })
  async delete(@Param('id') id: string) {
    return this.questionService.delete(id);
  }
}
