import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
@Injectable()
export class AuthService {
    constructor(private usersService: UsersService) {}

    async signUp(data: { name: string; email: string; password: string }) {
        const user = await this.usersService.createUser(data);
        return user;
    }
}
