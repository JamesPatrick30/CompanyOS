import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { CreateOrgDto } from './dto/createOrg.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user';
import type {
  OnboardingTokenPayload,
  AccessTokenPayload,
} from '../auth/interfaces/jwt-payload.interface';
import { OnboardGuard } from '../auth/guards/onboard.guard';
import { OnboardingUser } from '../common/decorators/onboarding';
import { RedisService } from '../redis/redis.service';

@Controller('organization')
export class OrganizationController {
  constructor(
    private readonly organizationService: OrganizationService,
    private readonly redisService: RedisService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createOrganization(
    @Body() createOrgDto: CreateOrgDto,
    @CurrentUser() user: AccessTokenPayload,
  ) {
    return this.organizationService.createOrganization(createOrgDto, user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':slug')
  async getOrganizationBySlug(
    @CurrentUser() user: AccessTokenPayload,
    @Param('slug') slug: string,
  ) {
    // Implement logic to retrieve organization by slug
    // You can use the user information if needed
    return this.organizationService.getOrganizationBySlug(slug);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getAllOrganizations(@CurrentUser() user: AccessTokenPayload) {
    // Implement logic to retrieve all organizations
    // You can use the user information if needed
    return this.organizationService.getOrganizationByOwnerId(user.sub);
  }

  @UseGuards(OnboardGuard)
  @Post('onboard/create')
  async getOnboardOrganizations(
    @Body() createOrgDto: CreateOrgDto,
    @OnboardingUser() user: OnboardingTokenPayload,
  ) {
    return this.organizationService.createOrganization(createOrgDto, user.sub);
  }
}
