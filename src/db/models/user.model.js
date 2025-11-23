import mongoose from "mongoose";

export const genderEnum = { male: "male", female: "female" }
export const roleEnum = { admin: "Admin", user: "User" }
export const providerEnum = { system: "system", google: "google" }
export const DateNow = () => Date.now() + (2 * 60 * 60 * 1000);

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      minLength: 2,
      maxLength: 20,
    },
    lastName: {
      type: String,
      required: true,
      minLength: 2,
      maxLength: 20,
    },
    email: {
      type: String,
      unique: true,
      required: true,
    },
    password: {
      type: String,
      required: function () {
        return this.provider !== providerEnum.system ? false : true
      }
    },
    oldPasswords: {
      type: [String],
    },
    gender: {
      type: String,
      enum: {
        values: Object.values(genderEnum),
        message: `gender only allow ${Object.values(genderEnum)}`
      },
      default: genderEnum.male,
    },
    role: {
      type: String,
      enum: {
        values: Object.values(roleEnum),
        message: `role only allow ${Object.values(roleEnum)}`
      },
      default: roleEnum.user,
    },
    provider: {
      type: String,
      enum: {
        values: Object.values(providerEnum),
        message: `provider only allow ${Object.values(providerEnum)}`
      },
      default: providerEnum.system,
    },

    picture: {
      secure_url: String,
      public_id: String
    },
    cover: [{
      secure_url: String,
      public_id: String
    }],
    phone: String,
    freezedAt: Date,
    freezedBy: { type: mongoose.Types.ObjectId, ref: "User" },
    restoredBy: { type: mongoose.Types.ObjectId, ref: "User" },
    confirmEmailOtp: {
      otp: {
        type: String,
        required: function () {
          return this.provider !== providerEnum.system ? false : true
        }
      },
      expireIn: Date,
      counter: {
        type: Number,
        default: 0
      },
      counterTimer: Date
    },
    forgotCode: String,
    confirmEmail: Date,
    changeLoginCredential: Date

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

userSchema.virtual("fullName").set(function (value) {
  const [firstName, lastName] = value?.split(" ") || [];
  this.set({ firstName, lastName })
}).get(function () {
  return this.firstName + " " + this.lastName
})

userSchema.virtual('messages', {
  localField: '_id',
  foreignField: 'receiverId',
  ref:'Message'
})

export const userModel = mongoose.models.User || mongoose.model("User", userSchema);
userModel.syncIndexes()