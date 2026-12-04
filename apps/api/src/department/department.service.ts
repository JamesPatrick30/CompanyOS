import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class DepartmentService {
  constructor(private readonly prismaService: PrismaService) {}

  // create a new department
    async createDepartment(name: string, organizationId: string) {
        
    }
}
