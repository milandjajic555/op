import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProvisioningModule } from './provisioning/provisioning.module';
import { LookupModule } from './lookup/lookup.module';
import { RadnikModule } from './radnik/radnik.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Makes process.env available everywhere
    }),
    ProvisioningModule,
    LookupModule,
    RadnikModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
