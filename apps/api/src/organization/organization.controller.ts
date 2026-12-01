import { Body, Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { CreateOrgDto } from './dto/createOrg.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user';
import type { tokenPayload } from '../auth/interfaces/jwt-payload.interface';
@Controller('organization')
export class OrganizationController {
    constructor(private readonly organizationService: OrganizationService) {}

    @UseGuards(JwtAuthGuard)
    @Post()
    async createOrganization(@Body() createOrgDto: CreateOrgDto, @CurrentUser() user: tokenPayload) {

        return this.organizationService.createOrganization(createOrgDto, user.sub);
    }

    @UseGuards(JwtAuthGuard)
    @Get(':slug')
    async getOrganizationBySlug(@CurrentUser() user: tokenPayload, @Param('slug') slug: string) {
        // Implement logic to retrieve organization by slug
        // You can use the user information if needed
        return this.organizationService.getOrganizationBySlug(slug);
    }

    @UseGuards(JwtAuthGuard)
    @Get()
    async getAllOrganizations(@CurrentUser() user: tokenPayload) {
        // Implement logic to retrieve all organizations
        // You can use the user information if needed
        return this.organizationService.getOrganizationByOwnerId(user.sub);
    }


}
