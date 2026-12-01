import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Organization } from '@repo/database';
import { CreateOrgDto } from './dto/createOrg.dto';
import slugify from 'slugify';
@Injectable()
export class OrganizationService {
    constructor(private readonly prisma: PrismaService) {}

    async createOrganization(data: CreateOrgDto, createdBy: string): Promise<Organization> {

        const slug = await slugify(data.name, { lower: true, strict: true });

        const existingOrg = await this.prisma.organization.findUnique({
            where:{
                slug: slug
            }
        })


        if (existingOrg) {
            throw new ConflictException('Organization with this slug already exists');
        }

        return await this.prisma.organization.create({
            data: {
                createdByUserId: createdBy,
                name: data.name,
                slug: slug,
                description: data.description? data.description : null,
                industry: data.industry? data.industry : null,
                companySize: data.companySize as Organization['companySize'] | undefined,
            },
        });
    }

    async getOrganizationBySlug(slug: string): Promise<Organization | null> {
        return await this.prisma.organization.findUnique({
            where: {
                slug: slug,
            },
        });
    }

    async getOrganizationByOwnerId(id: string): Promise<Organization> {
        const user = await this.prisma.user.findUnique({
            where: {
                id: id,
            },
            select: {
                createdOrganizations: true,
            },
        })

        if (!user || user.createdOrganizations.length === 0) {
            throw new NotFoundException('No organization found for this user');
        }

        return user.createdOrganizations[0];
    }
}
