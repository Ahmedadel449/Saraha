import mongoose from "mongoose";
import { DateNow } from "./user.model.js";



const messageSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
      minLength: 2,
      maxLength: 20000,
      required: function () {
        return this.attachments?.length ? false : true
      },
    },
    attachments: [{
      secure_url: String,
      public_id: String
    }],

    receiverId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true
    },
    senderId: {
      type: mongoose.Types.ObjectId,
      ref: "User",
    },
    freezedAt: Date,
    freezedBy: { type: mongoose.Types.ObjectId, ref: "User" },
    restoredBy: { type: mongoose.Types.ObjectId, ref: "User" },
    
  },
{
  timestamps: {
    currentTime: () => DateNow()
  },
  toObject: { virtuals: true },
  toJSON: { virtuals: true },
  strict: false
}
);



export const MessageModel = mongoose.models.Message || mongoose.model("Message", messageSchema);