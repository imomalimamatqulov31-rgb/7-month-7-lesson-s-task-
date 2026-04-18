import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Schema as MongooseSchema, Types } from "mongoose";

@Schema({
    timestamps: true,
    versionKey: false
})
export class Address {
@Prop()
declare address_name: string

@Prop()
declare address: string

@Prop()
declare location: number[]

@Prop({
    type: MongooseSchema.Types.ObjectId, ref: "User"
})
@Prop({ type: MongooseSchema.Types.ObjectId, ref: "User" })
declare user_id: Types.ObjectId;


@Prop()
declare last_state: string
}




export const AddressSchema = SchemaFactory.createForClass(Address)