import { Action, Command, Ctx, Hears, On, Start, Update } from "nestjs-telegraf";

import { Context, Markup } from "telegraf";
import { keyboard } from "telegraf/markup";
import { BotService } from "./bot.service";

@Update()

export class BotUpdate {
  constructor(
    private readonly botService: BotService
  ){}

  @Start()
  async onStart(@Ctx() ctx: Context) {
    return this.botService.onStart(ctx)
  }
  @On("contact")
  onContact(@Ctx() ctx: Context) {
    return this.botService.onContact(ctx)
  }

  @Command("address")
  async onAdress(@Ctx() ctx: Context) {
    return this.botService.onAdress(ctx)
  }

   

  @Hears("Yangi manzil qo'shish")
  addNewAddress(@Ctx() ctx: Context) {
   return this.botService.addNewAddress(ctx)
  }

  @Hears("Mening manzillarim")
  myAddresses(@Ctx() ctx: Context){
    return this.botService.myAddresses(ctx)
  }




  @On("location")
  onLocation(@Ctx() ctx: Context) {
    return this.botService.onLocation(ctx)
  }



 @Command("food")
async onFood(@Ctx() ctx: Context) {
  return this.botService.onFood(ctx)
}



  @Hears("Yangi ovqat qo'shish")
   addNewFood(@Ctx() ctx: Context) {
    return this.botService.addNewFood(ctx)
  }

  @Hears("Mening ovqatlarim")
  myFoods(@Ctx() ctx: Context) {
    return this.botService.myFoods(ctx)
  }


@On("text")
onText(@Ctx() ctx: Context) {
  const text = (ctx.message as any).text;

 
  if (text.startsWith("/")) return;

  return this.botService.onText(ctx);
}
 

@Command("stop")
async onStop(@Ctx() ctx: Context) {
  return this.botService.onStop(ctx)}
}