import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { BotController } from './bot.controller';
import { BotUpdate } from './bot.update';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './model/bot.entity';
import { Address, AddressSchema } from './model/Address.model';
import { Food, FoodSchema } from './model/Food.model';

@Module({
  imports: [MongooseModule.forFeature([{
    name: User.name,
    schema: UserSchema
  },
  {
    name: Address.name,
    schema: AddressSchema
  },
  {
    name: Food.name,
    schema: FoodSchema
  }
])],
  controllers: [BotController],
  providers: [BotService, BotUpdate],
})
export class BotModule {}
