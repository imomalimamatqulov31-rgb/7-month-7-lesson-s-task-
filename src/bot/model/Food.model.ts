import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Types } from "mongoose";

@Schema({
  timestamps: true,
  versionKey: false
})
export class Food {

  @Prop({ })
  declare food_name: string;

  @Prop({ required: true })
  declare price: number;

  @Prop()
  declare description?: string;

  @Prop({ default: true })
  declare is_available: boolean;

  @Prop({ type: Types.ObjectId, ref: "User" })
  declare user_id: Types.ObjectId;

  @Prop({ default: "food_name" })
  declare last_state: string;
}

export const FoodSchema = SchemaFactory.createForClass(Food);