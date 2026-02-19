import {
  ConflictException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { RegisterDto } from './dto/register.dto';
import { Prisma, User } from '@prisma/client';

type AuthenticatedUser = Omit<User, 'passwordHash'>;

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  private mapPrismaError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P1001'
    ) {
      throw new ServiceUnavailableException(
        'Database unavailable. Start PostgreSQL and retry.',
      );
    }
    throw error;
  }

  async validateUser(email: string, pass: string): Promise<AuthenticatedUser | null> {
    try {
      const user = await this.usersService.findOne(email);
      if (user && (await argon2.verify(user.passwordHash, pass))) {
        const { passwordHash: _passwordHash, ...result } = user;
        return result;
      }
      return null;
    } catch (error) {
      this.mapPrismaError(error);
    }
  }

  login(user: Pick<User, 'id' | 'email'>) {
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
    };
  }

  async register(registerDto: RegisterDto) {
    try {
      const existingUser = await this.usersService.findOne(registerDto.email);
      if (existingUser) {
        throw new ConflictException('User already exists');
      }

      const newUser = await this.usersService.create({
        email: registerDto.email,
        passwordHash: registerDto.password,
        name: registerDto.name,
      });

      return this.login(newUser);
    } catch (error) {
      this.mapPrismaError(error);
    }
  }
}
