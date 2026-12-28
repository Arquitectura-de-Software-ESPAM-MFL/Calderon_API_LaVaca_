import { Module } from '@nestjs/common';
import { UsersController } from './controllers/users.controller.js';
import { UsersService } from './services/users.service.js';
import { MetasController } from './controllers/metas.controller.js';
import { MetasService } from './services/metas.service.js';
import { FriendsController } from './controllers/friends.controller.js';
import { FriendsService } from './services/friends.service.js';
import { AportesController } from './controllers/aportes.controller.js';
import { AportesService } from './services/aportes.service.js';
import { NotificationsController } from './controllers/notifications.controller.js';
import { NotificationsService } from './services/notifications.service.js';
import { UsersRepository } from './repositories/users.repository.js';
import { MetasRepository } from './repositories/metas.repository.js';
import { FriendsRepository } from './repositories/friends.repository.js';
import { AportesRepository } from './repositories/aportes.repository.js';
import { NotificationsRepository } from './repositories/notifications.repository.js';
import { AuthController } from './controllers/auth.controller.js';
import { AuthService } from './services/auth.service.js';
import { AdministrationService } from './services/administration/administration.service.js';
import { AdministrationController } from './controllers/administration/administration.controller.js';
import { ReportsController } from './controllers/reports/reports.controller.js';
import { ReportsService } from './services/reports/reports.service.js';

@Module({
  imports: [],
  controllers: [
    UsersController,
    MetasController,
    FriendsController,
    AportesController,
    NotificationsController,
    AuthController,
    AdministrationController,
    ReportsController,
  ],
  providers: [
    UsersService,
    MetasService,
    FriendsService,
    AportesService,
    NotificationsService,
    UsersRepository,
    MetasRepository,
    FriendsRepository,
    AportesRepository,
    NotificationsRepository,
    AuthService,
    AdministrationService,
    ReportsService,
  ],
})
export class AppModule {}