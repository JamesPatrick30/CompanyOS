import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Organization } from '@repo/database';
import { CreateOrgDto } from './dto/createOrg.dto';
import slugify from 'slugify';
import { RedisService } from "../redis/redis.service";
@Injectable()
export class OrganizationService {
    constructor(private readonly prisma: PrismaService, private readonly redis: RedisService) {}

    async createOrganization(data: CreateOrgDto, createdBy: string): Promise<any> {

        const slug = await slugify(data.name, { lower: true, strict: true });

        const existingOrg = await this.prisma.organization.findUnique({
            where:{
                slug: slug
            }
        })


        if (existingOrg) {
            throw new ConflictException('Organization with this slug already exists');
        }

        return await this.prisma.$transaction(async (tx) => {
            const organization = await tx.organization.create({
            data: {
                name: data.name,
                slug: slug,
                createdByUserId: createdBy,
            },
            });

            await tx.membership.create({
                data: {
                    userId: createdBy,
                    organizationId: organization.organizationId,
                    role: 'OWNER',
                    status: 'ACTIVE',
                },
            });
        });
    }


    async getOrganizationBySlug(slug: string): Promise<Organization | null> {
        const cachedOrg = await this.redis.get(`organization:${slug}`);
        if (cachedOrg) {
            return JSON.parse(cachedOrg);
        }

        const org = await this.prisma.organization.findUnique({
            where: {
                slug: slug,
            },
        });

        if (org) {
            await this.redis.set(`organization:${slug}`, JSON.stringify(org), 3600); // Cache for 1 hour
        }
        return org;
    }

    async getOrganizationByOwnerId(id: string): Promise<Organization> {
        
        const cachedOrg = await this.redis.get(`organization:owner:${id}`);
        if (cachedOrg) {
            return JSON.parse(cachedOrg);
        }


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
        await this.redis.set(`organization:owner:${id}`, JSON.stringify(user?.createdOrganizations[0]), 3600); // Cache for 1 hour

        return user.createdOrganizations[0];
    }

    async getOrganizationById(id: string): Promise<Organization | null> {
        const cachedOrg = await this.redis.get(`organization:id:${id}`);
        if (cachedOrg) {
            return JSON.parse(cachedOrg);
        }

        const org = await this.prisma.organization.findUnique({
            where: {
                organizationId: id,
            },
        });

        if (org) {
            await this.redis.set(`organization:id:${id}`, JSON.stringify(org), 3600); // Cache for 1 hour
        }
        return org;
    }
    
}
