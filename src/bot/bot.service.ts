import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Ctx } from 'nestjs-telegraf';
import { Context, Markup } from 'telegraf';
import { User } from './model/bot.entity';
import { Address } from './model/Address.model';
import { Food } from './model/Food.model';
import { text } from 'stream/consumers';

@Injectable()
export class BotService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @InjectModel(Address.name) private readonly addressModel: Model<Address>,
    @InjectModel(Food.name) private readonly foodModel: Model<Food>

  ) {}
  async onStart(@Ctx() ctx: Context) {
    const userId = ctx.from?.id
    const findUser = await this.userModel.findOne({
      user_id: userId})
      if(!findUser) {
      await this.userModel.create({
          user_id: userId,
          username: ctx.from?.username,
          firstname: ctx.from?.first_name,
          lastname: ctx.from?.last_name
        })
        await ctx.reply("Iltimos telefon raqamnini yuboring", {
          reply_markup: {
            keyboard: [
              [{text: "Kontaktni yuborish", request_contact: true}]
            ],
            resize_keyboard: true,
            one_time_keyboard: true
          }
        })
      }else if(!findUser.status){
          await ctx.reply("Iltimos telefon raqamnini yuboring", {
          reply_markup: {
            keyboard: [
              [{text: "Kontaktni yuborish", request_contact: true}]
            ],
            resize_keyboard: true,
            one_time_keyboard: true
          }
        })
      } else{
        await ctx.reply("Siz allaqachon ro'yxatdan o'tgansiz")
      }

  }
  async onContact(@Ctx() ctx: Context) {
    if("contact" in ctx.message!) {
      const userId = ctx.from?.id
      const user = await this.userModel.findOne({user_id: userId})
      if(!user) {
        await ctx.reply("Iltimos /start buyrug'ini yuboring", {
          reply_markup: {
            keyboard: [[{text: "/start"}]],
            resize_keyboard: true,
            one_time_keyboard: true
          }
        })
        
      }else if(userId != ctx.message.contact?.user_id) {
        await ctx.reply("Iltimos o'z raqamingizni yuboring", {
          reply_markup: {
            keyboard: [[{text: "O'zingizni kontaktingizni yuborish", request_contact: true}]],
            resize_keyboard: true,
            one_time_keyboard: true
          }
        })
      }else{
        await user.updateOne({phone_num: ctx.message.contact?.phone_number, status: true})
        await ctx.reply("Siz muvaffaqiyatli ro'yxatdan o'tdingiz", {
       
            reply_markup: {
    keyboard: [
    ],
    resize_keyboard: true
          }
        })
      }
      
  }}

  async onStop(@Ctx() ctx: Context) {
  const userId  = ctx.from!.id;
  const user  = await this.userModel.findOne({
    user_id: userId
  })
  if(!user){
  
    await ctx.reply("Siz avval ro'yhatdan o'tmagansiz!!!", {
      reply_markup: {
        keyboard: [[{text: "Kontaktingizni yuboring", request_contact: true}]],
        resize_keyboard: true,
        one_time_keyboard: true
      }
    })
  }else if(user.status){
    await user.updateOne({phone_num: null, status: false})
    await ctx.reply("Siz botdan chiqdingiz", {
      reply_markup: {
        remove_keyboard: true
      }
    })
  }
  }

  async onAdress(@Ctx() ctx: Context) {
    await ctx.reply("Manzillarim", {
      ...Markup.keyboard([
        ["Mening manzillarim", "Yangi manzil qo'shish"],
      ]).resize()
    })
 
  } 

  async addNewAddress(@Ctx() ctx: Context) {
    const userId = ctx.from!.id
    const user = await this.userModel.findOne({user_id: userId})
    if(!user) {
      await ctx.reply("Siz avval ro'yhatdan o'tmagansiz!!!", {
        ...Markup.keyboard([["/start"]])
        .resize()
        .oneTime()
      })
    }else{
      await this.addressModel.create({
        last_state: "address_name",
        user_id: user._id
      })
      await ctx.reply("Iltimos manzilga nom bering. Masalan (Najot ta\'lim)", {
        reply_markup: {
          remove_keyboard: true
        }
      })
    } 
  } 
  
 


async onText(@Ctx() ctx: Context) {
  const userId = ctx.from!.id;

  if (!("text" in ctx.message!)) return;

  const user = await this.userModel.findOne({ user_id: userId });

  if (!user) {
    return ctx.reply("Siz avval ro'yxatdan o'tmagansiz!!!", {
      ...Markup.keyboard([["/start"]]).resize().oneTime()
    });
  }

  const text = ctx.message.text;

  const address = await this.addressModel.findOne({
    user_id: user._id, // ⚠️ FIX: user._id emas
    last_state: { $ne: "success" }
  });

  if (address) {
    if (address.last_state === "address_name") {
      await address.updateOne({
        address_name: text,
        last_state: "address"
      });

      return ctx.reply("Endi manzilni yuboring", {
        reply_markup: { remove_keyboard: true }
      });
    }

    if (address.last_state === "address") {
      await address.updateOne({
        address: text,
        last_state: "location"
      });

      return ctx.reply("📍 Lokatsiyani yuboring", {
        reply_markup: {
          keyboard: [[{ text: "📍 Manzilni yuborish", request_location: true }]],
          resize_keyboard: true,
          one_time_keyboard: true
        }
      });
    }
  }
  const food = await this.foodModel.findOne({
    user_id: user._id,
    last_state: { $ne: "success" }
  });

  if (food) {
    if (food.last_state === "food_name") {
      await food.updateOne({
        food_name: text,
        last_state: "price"
      });

      return ctx.reply("💰 Narxni kiriting");
    }

    if (food.last_state === "price") {
      await food.updateOne({
        price: Number(text),
        last_state: "description"
      });

      return ctx.reply("📝 Tavsif kiriting");
    }

    if (food.last_state === "description") {
      await food.updateOne({
        description: text,
        last_state: "success"
      });

      return ctx.reply("✅ Ovqat saqlandi!");
    }
  }
}
 
  async onLocation(@Ctx() ctx: Context) {
     const userId = ctx.from!.id
    const user = await this.userModel.findOne({user_id: userId})
    if("location" in ctx.message!){
      if(!user){
         await ctx.reply("Siz avval ro'yhatdan o'tmagansiz!!!", {
        ...Markup.keyboard([["/start"]])
        .resize()
        .oneTime()
      })
      }else{
         const address = await this.addressModel.findOne({user_id: user._id})
         if(address){
          if(address.last_state == "location"){
            await address.updateOne({location: [ctx.message.location.latitude, ctx.message.location.longitude], last_state: "success"})
            await ctx.reply("Manzilingiz muvaffaqiyatli saqlandi", {
              reply_markup: {
                remove_keyboard: true
              }
            })
          }
         }
      }
    }
  }
 async myAddresses(@Ctx() ctx: Context) {
  const userId = ctx.from!.id;

  const user = await this.userModel.findOne({ user_id: userId });
  if (!user) {
    return ctx.reply("Siz ro'yxatdan o'tmagansiz");
  }

  const addresses = await this.addressModel.find({ user_id: user._id });

  if (!addresses.length) {
    return ctx.reply("Sizda hali manzil yo'q");
  }

  let text = "📦 Sizning manzillaringiz:\n\n";

  for (let i = 0; i < addresses.length; i++) {
    text += `${i + 1}) 📍 ${addresses[i].address_name}\n`;
  }

  return ctx.reply(text);
}

   async onFood(ctx: Context) {
  await ctx.reply("Ovqatlarim", {
    ...Markup.keyboard([
      ["Mening ovqatlarim", "Yangi ovqat qo'shish"],
    ]).resize()
  });
}

  async addNewFood(@Ctx() ctx: Context) {
    const userId = ctx.from!.id
    const user = await this.userModel.findOne({user_id: userId})
    if(!user) {
      await ctx.reply("Siz avval ro'yhatdan o'tmagansiz!!!", {
        ...Markup.keyboard([["/start"]])
        .resize()
        .oneTime()
      })
    }else{
      await this.foodModel.create({
        food_name: "",
  price: 0,
  description: "",
  user_id: user._id,
  last_state: "food_name"
      })
      await ctx.reply("Iltimos ovqatga nom bering. Masalan (palov)", {
        reply_markup: {
          remove_keyboard: true
        }
      })
    } 
  } 

  async myFoods(@Ctx() ctx: Context) {
  const userId = ctx.from!.id;

  const user = await this.userModel.findOne({ user_id: userId });
  if (!user) {
    return ctx.reply("Siz ro'yxatdan o'tmagansiz");
  }

  const foods = await this.foodModel.find({ user_id: user._id });

  if (!foods.length) {
    return ctx.reply("Sizda hali ovqat yo'q");
  }

  let text = "📦 Sizning ovqatlaringiz:\n\n";

  for (let i = 0; i < foods.length; i++) {
    text += `${i + 1}) 📍 ${foods[i].food_name}\n`;
  }

  return ctx.reply(text);
}
}             