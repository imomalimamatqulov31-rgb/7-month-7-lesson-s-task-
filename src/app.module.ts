import { Module } from '@nestjs/common';
import { BotModule } from './bot/bot.module';
import { ConfigModule } from '@nestjs/config';
import { TelegrafModule } from 'nestjs-telegraf';
import { MongooseModule } from '@nestjs/mongoose';


@Module({
  imports: [ ConfigModule.forRoot({
    envFilePath: '.env',
    isGlobal: true
  }),
  MongooseModule.forRoot(process.env.MONGO_URI as string),
  TelegrafModule.forRootAsync({
    useFactory: () => ({
      token: process.env.BOT_TOKEN!,
      include: [BotModule],
      middlewares: []

    })
  }),
    BotModule],
  controllers: [],
  providers: [],
})
export class AppModule {}

