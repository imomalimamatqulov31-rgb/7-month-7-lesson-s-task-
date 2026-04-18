import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  try{
  
    const app = await NestFactory.create(AppModule);
    const PORT  = process.env.PORT ?? 3000;
    await app.listen(PORT, () => console.log(`BOT started on port ${PORT}`));
  
  } catch (err: any){
    console.log(`Server failed to start &{er.message}`);
    process.exit(1)
  }
  
}
bootstrap();