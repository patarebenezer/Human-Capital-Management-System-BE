import {
  BadRequestException,
  Body,
  Controller,
  Param,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBasicAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { isUUID } from 'class-validator';
import { ParseFormDataInterceptor } from 'src/modules/discussion-forum-recommendation/schema/ParseFormDataInterceptor';
import { ResponseMessage } from 'src/shared/decorators/response.decorator';
import { responseMessage } from 'src/shared/utils/constant';
import { imageFileFilter } from 'src/shared/utils/imageFileFilter';
import { DiscussionForumRecommendationService } from './discussion-forum-recommendation.service';
import { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { UpdateRecommendationDto } from './dto/update-recommendation.dto';
import { ForumRecommendation } from './entities/forum-recommendation.entity';

@ApiTags('Discussion Forum Recommendation')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'discussion-forum',
})
export class DiscussionForumRecommendationController {
  constructor(
    private readonly forumRecommendationService: DiscussionForumRecommendationService,
  ) {}

  @Post(':forum_id/recommendations')
  @ApiBody({
    type: CreateRecommendationDto,
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('attachmentClarification', {
      limits: {
        fileSize: +process.env.MAX_FILE_SIZE || 5 * 1024 * 1024,
      },
      fileFilter: imageFileFilter,
    }),
    ParseFormDataInterceptor,
  )
  @ResponseMessage(responseMessage.SUCCESSFULLY_CREATED)
  createRecommendationForumEmployee(
    @Param('forum_id') forum_id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() createRecommendationDto: CreateRecommendationDto,
  ): Promise<ForumRecommendation> {
    if (!isUUID(forum_id))
      throw new BadRequestException(
        `Invalid UUID format for Forum ID '${forum_id}'`,
      );
    return this.forumRecommendationService.createRecommendations(
      forum_id,
      file,
      createRecommendationDto,
    );
  }

  @Put(':forum_id/recommendations/:recommendation_id')
  @ApiBody({
    type: UpdateRecommendationDto,
  })
  @ResponseMessage(responseMessage.SUCCESS)
  updateRecommendationForumEmployee(
    @Param('forum_id') forum_id: string,
    @Param('recommendation_id') recommendation_id: string,
    @Body() updateRecommendationDto: UpdateRecommendationDto,
  ): Promise<ForumRecommendation> {
    if (!isUUID(forum_id))
      throw new BadRequestException(
        `Invalid UUID format for Forum ID '${forum_id}'`,
      );
    if (!isUUID(recommendation_id))
      throw new BadRequestException(
        `Invalid UUID format for Employee ID '${recommendation_id}'`,
      );
    return this.forumRecommendationService.updateRecommendations(
      forum_id,
      recommendation_id,
      updateRecommendationDto,
    );
  }
}
