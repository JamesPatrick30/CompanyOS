import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';

@Injectable()
export class CommonService {
  constructor() {}

  async verifyPassword(hash: string, password: string): Promise<boolean> {
    return argon2.verify(hash, password);
  }
}
