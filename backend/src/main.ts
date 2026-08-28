import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Omogućava automatsku validaciju za sve DTO klase (class-validator)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Uklanja polja koja nisu definisana u DTO-u
      forbidNonWhitelisted: true, // Baca grešku ako stigne nepoznato polje
      transform: true, // Automatski konvertuje tipove (npr. string u number gdje je potrebno)
    }),
  );

  // Omogućavanje CORS-a za komunikaciju sa Next.js frontendom
  app.enableCors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://192.168.100.217:3000'], // Adresa Next.js frontenda
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();