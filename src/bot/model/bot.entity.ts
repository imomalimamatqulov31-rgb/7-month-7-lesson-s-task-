import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";


@Schema({
    timestamps: true,
    versionKey:false
})

export class User {
    @Prop({
        required: [true, "User id is required"], type: Number
   
    })
         declare user_id: number

    @Prop()
     declare username: string

     @Prop({type: String})
     declare firstname: string

     
        @Prop({ type: String })
     declare lastname: string

     @Prop({type: String})
     declare phone_num: string

     @Prop({type: Boolean, default: false})
     declare status: boolean
}

export const UserSchema = SchemaFactory.createForClass(User)
