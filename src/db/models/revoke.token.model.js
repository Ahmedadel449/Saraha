import mongoose from "mongoose";
import { DateNow } from "./user.model.js";


const tokenSchema = new mongoose.Schema(
  {
    tokenId: {
      type: String,
      required: true,
    },
    expiresAccessDate: Date ,
    expiresRefreshDate: Date
  },
  {
    timestamps: {
      currentTime: () => DateNow()
    },
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  }
);

export const RevokeTokenModel = mongoose.models.RevokeToken || mongoose.model("RevokeToken", tokenSchema);
