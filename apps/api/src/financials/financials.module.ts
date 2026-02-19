import { Module } from '@nestjs/common';
import { InvoicesController } from './invoices.controller';
import { EstimatesController } from './estimates.controller';
import { PayslipsController } from './payslips.controller';
import { InvoicesService } from './invoices.service';
import { EstimatesService } from './estimates.service';
import { PayslipsService } from './payslips.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [InvoicesController, EstimatesController, PayslipsController],
  providers: [
    InvoicesService,
    EstimatesService,
    PayslipsService,
    PrismaService,
  ],
})
export class FinancialsModule {}
