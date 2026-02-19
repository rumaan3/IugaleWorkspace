import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { ClientsModule } from './clients/clients.module';
import { TasksModule } from './tasks/tasks.module';
import { EventsModule } from './events/events.module';
import { LeavesModule } from './leaves/leaves.module';
import { FinancialsModule } from './financials/financials.module';
import { NoticeBoardModule } from './notice-board/notice-board.module';
import { GroupsModule } from './groups/groups.module';
import { TimeEntriesModule } from './time-entries/time-entries.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    ClientsModule,
    TasksModule,
    EventsModule,
    LeavesModule,
    FinancialsModule,
    NoticeBoardModule,
    GroupsModule,
    TimeEntriesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
