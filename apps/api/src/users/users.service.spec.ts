import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: {
    user: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
    tenantUser: {
      findUnique: jest.Mock;
      create: jest.Mock;
    };
    employeeProfile: {
      upsert: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      tenantUser: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      employeeProfile: {
        upsert: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should throw when user already belongs to tenant', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'user-1' });
    prisma.tenantUser.findUnique.mockResolvedValue({ id: 'member-1' });

    await expect(
      service.createTenantMember('tenant-1', {
        name: 'Existing User',
        email: 'existing@iugale.com',
      }),
    ).rejects.toThrow('User already exists in this tenant');
  });

  it('should create new tenant member for a new user', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(null);

    const tx = {
      user: {
        create: jest.fn().mockResolvedValue({ id: 'user-2' }),
        update: jest.fn(),
      },
      tenantUser: {
        create: jest.fn().mockResolvedValue({ id: 'member-2' }),
      },
      employeeProfile: {
        upsert: jest.fn().mockResolvedValue({ id: 'profile-2' }),
      },
    };

    prisma.$transaction.mockImplementation(async (handler) => handler(tx));
    prisma.tenantUser.findUnique.mockResolvedValue({
      id: 'member-2',
      role: 'EMPLOYEE',
      user: { id: 'user-2', name: 'New User', email: 'new@iugale.com' },
    });

    const result = await service.createTenantMember('tenant-1', {
      name: 'New User',
      email: 'new@iugale.com',
      role: 'EMPLOYEE',
      department: 'Engineering',
      designation: 'Developer',
      skills: ['React'],
    });

    expect(tx.user.create).toHaveBeenCalled();
    expect(tx.tenantUser.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tenantId: 'tenant-1',
          role: 'EMPLOYEE',
        }),
      }),
    );
    expect(result).toEqual(
      expect.objectContaining({
        id: 'member-2',
      }),
    );
  });
});
