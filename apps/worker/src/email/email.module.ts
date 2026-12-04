import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';

import { EmailProcessor } from './email.processor';
import { EmailService } from './email.service';

import { ConfigModule } from "@nestjs/config";
@Module({
  imports: [
    ConfigModule,
    BullModule.registerQueue({
      name: 'email',
    }),
  ],
  providers: [
    EmailProcessor,
    EmailService,
  ],
  exports: [
    EmailService,
  ],
})
export class EmailModule {}