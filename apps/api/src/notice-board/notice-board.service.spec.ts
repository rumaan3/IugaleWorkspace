import { Test, TestingModule } from '@nestjs/testing';
import { NoticeBoardService } from './notice-board.service';
import { PrismaService } from '../prisma/prisma.service';

describe('NoticeBoardService', () => {
  let service: NoticeBoardService;
  let prisma: {
    user: {
      findFirst: jest.Mock;
    };
    notice: {
      create: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findFirst: jest.fn(),
      },
      notice: {
        create: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NoticeBoardService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<NoticeBoardService>(NoticeBoardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create notice for tenant', async () => {
    prisma.user.findFirst.mockResolvedValue({ id: 'user-1' });
    prisma.notice.create.mockResolvedValue({ id: 'notice-1' });

    await service.create('tenant-1', {
      title: 'Policy Update',
      content: 'New policy is live.',
      type: 'POLICY',
    });

    expect(prisma.notice.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tenantId: 'tenant-1',
          authorId: 'user-1',
          type: 'POLICY',
        }),
      }),
    );
  });
});
