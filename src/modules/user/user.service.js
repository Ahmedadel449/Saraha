
import { customAlphabet } from "nanoid";
import { roleEnum, userModel } from "../../db/models/user.model.js";
import { asyncHandler, successResponse } from "../../utils/response.js";
import { decryptEncription, generateEncription } from "../../utils/security/encryption.security.js";
import { compareHash, generateHash } from "../../utils/security/hash.security.js";

import { emailEvent } from "../../utils/events/email.event.js";
import { RevokeTokenModel } from "../../db/models/revoke.token.model.js";
import { cloud, deleteByPrefix, deleteResources, uploadFile, uploadFiles } from "../../utils/multer/cloudinary.js";



export const profile = asyncHandler(
  async (req, res, next) => {
    const user = await userModel.findById(req.user._id).populate({ path: 'messages', select: "_id content attachments senderId " }).select("-password -role");
    req.user.phone = await decryptEncription({ cipher: req.user.phone })
    // console.log(req.user);

    return successResponse({ res, message: "done", data: user });
  }
)

export const shareProfile = asyncHandler(
  async (req, res, next) => {
    const { userId } = req.params
    const user = await userModel.findOne({ _id: userId }).select("-password -role")

    if (user) {
      user.phone = await decryptEncription({ cipher: user.phone })

    }

    return user
      ? successResponse({ res, message: "done", data: user })
      : next(new Error("not register account"));
  }
)

export const updataProfile = asyncHandler(
  async (req, res, next) => {
    if (req.body.phone) {
      req.body.phone = await generateEncription({ plainText: req.body.phone })
    }

    const user = await userModel.findOneAndUpdate(
      {
        _id: req.user._id
      },
      {
        $set: req.body,
        $inc: { __v: 1 }
      },
      {
        new: true
      }
    )

    return successResponse({ res, message: "done", data: user })

  }
)

//local file upload
// export const profileImage = asyncHandler(
//   async (req, res, next) => {
//     // console.log({file : req.file});


//     await userModel.findOneAndUpdate(
//       { _id: req.user._id },
//       {
//         $set: { picture: req.file.finalPath },
//         $inc: { __v: 1 }
//       }
//     )
//     return successResponse({ res, message: "done" })

//   }
// )

//local file upload
// export const profileCoverImage = asyncHandler(
//   async (req, res, next) => {

//     let coverImagesPaths = [];
//     for (const file of req.files) {
//       coverImagesPaths.push(file.finalPath);
//     }
//     console.log({files : req.files , coverImagesPaths});


//     await userModel.findOneAndUpdate(
//       { _id: req.user._id },
//       {
//         $set: { cover: coverImagesPaths },
//         $inc: { __v: 1 }
//       }
//     )
//     return successResponse({ res, message: "done" })

//   }
// )

//cloud file upload
export const profileImage = asyncHandler(
  async (req, res, next) => {
    // console.log({file : req.file});  

    const cloudUpload = await uploadFile({ file: req.file, path: `user/${req.user._id}` });
    const user = await userModel.findOneAndUpdate(
      { _id: req.user._id },
      {
        $set: { picture: { secure_url: cloudUpload.secure_url, public_id: cloudUpload.public_id } },
        $inc: { __v: 1 }
      }, {
      new: false
    }
    )

    if (user?.picture?.public_id) {
      await cloud().uploader.destroy(user.picture.public_id)
    }
    return successResponse({ res, message: "done", })

  }
)


//cloud file upload
export const profileCoverImage = asyncHandler(
  async (req, res, next) => {

    const attachments = await uploadFiles({ files: req.files, path: `user/${req.user._id}/cover` });

    const user = await userModel.findOneAndUpdate(
      { _id: req.user._id },
      {
        $set: { cover: attachments },
        $inc: { __v: 1 }
      }, {
      new: false
    }
    )
    if (user?.cover?.length) {
      await deleteResources({ public_ids: user.cover.map(ele => ele.public_id) })
    }

    return successResponse({ res, message: "done", data: user })

  }
)

export const freezeAccount = asyncHandler(
  async (req, res, next) => {
    const { userId } = req.params
    if (userId && req.user.role !== roleEnum.admin) {
      return next(new Error("not authorized account", { cause: 403 }));
    }

    const user = await userModel.updateOne(
      {
        _id: userId ? userId : req.user._id,
        freezedAt: { $exists: false },
      },
      {
        $set: { freezedAt: Date.now(), freezedBy: req.user._id },
        $unset: { restoredBy: 1 },
        $inc: { __v: 1 }
      },
    )

    return user.matchedCount ? successResponse({ res, message: "done", data: user })
      : next(new Error("account already freezed or not found", { cause: 404 }));

  }
)

export const restoreAccount = asyncHandler(
  async (req, res, next) => {
    const { userId } = req.params
    if (userId && req.user.role !== roleEnum.admin) {
      return next(new Error("not authorized account", { cause: 403 }));
    }


    const user = await userModel.updateOne(
      {
        _id: userId ? userId : req.user._id,
        freezedAt: { $exists: true }
      },
      {
        $set: { restoredBy: req.user._id },
        $unset: { freezedAt: 1, freezedBy: 1 },
        $inc: { __v: 1 }
      },
    )

    return user.matchedCount ? successResponse({ res, message: "done", data: user })
      : next(new Error("account not freezed", { cause: 404 }));

  }
)

export const deleteAccount = asyncHandler(
  async (req, res, next) => {
    const { userId } = req.params
    if (userId && req.user.role !== roleEnum.admin) {
      return next(new Error("not authorized account", { cause: 403 }));
    }

    const user = await userModel.deleteOne(
      {
        _id: userId ? userId : req.user._id,
        freezedAt: { $exists: true },
      }

    )

    if (user.deletedCount) {
      await deleteByPrefix({ prefix: `user/${userId ? userId : req.user._id}` })
    }

    return user.deletedCount ? successResponse({ res, message: "done", data: user })
      : next(new Error("account already deleted or not soft delete", { cause: 404 }));

  }
)

export const updatePassword = asyncHandler(
  async (req, res, next) => {
    const { oldPassword, password } = req.body

    if (! await compareHash({ plainText: oldPassword, hashValue: req.user.password })) {
      return next(new Error("in valid old password", { cause: 404 }))
    }

    for (const hash of req.user.oldPasswords || []) {
      if (await compareHash({ plainText: password, hashValue: hash })) {
        return next(new Error("you can`t use old passwords", { cause: 404 }))
      }
    }

    const hashPassword = await generateHash({ plainText: password })
    const user = await userModel.updateOne(
      {
        _id: req.user._id,
      },
      {
        $set: { password: hashPassword, changeLoginCredential: Date.now() },
        $push: { oldPasswords: req.user.password },
        $inc: { __v: 1 }
      }
    )

    return user.matchedCount ? successResponse({ res, message: "done", data: user })
      : next(new Error("account already deleted or not soft delete", { cause: 404 }));

  }
)

export const sendPasswordOTP = asyncHandler(
  async (req, res, next) => {
    const { email } = req.body
    const otp = customAlphabet("1234567890", 6)();
    const hashOtp = await generateHash({ plainText: otp })


    const user = await userModel.findOneAndUpdate(
      {
        email,
        freezedAt: { $exists: false },
        confirmEmail: { $exists: true },
      },
      {
        forgotCode: hashOtp
      },
      {
        new: true,
      }
    )
    if (!user) {
      return next(new Error("account not exist", { cause: 404 }));
    }
    emailEvent.emit("forgotPassword", {
      to: email,
      subject: "forgot password otp",
      sub: "forget password otp", //for html body
      otp,
    })

    return successResponse({ res, message: "done" })


  }
)

export const verfiyPasswordOTP = asyncHandler(
  async (req, res, next) => {
    const { email, otp } = req.body

    const user = await userModel.findOne(
      {
        email,
        freezedAt: { $exists: false },
        confirmEmail: { $exists: true },
      }
    )

    if (!user) {
      return next(new Error("account not exist", { cause: 404 }));
    }

    if (! await compareHash({ plainText: otp, hashValue: user.forgotCode })) {
      return next(new Error("otp not valid", { cause: 400 }));
    }


    return successResponse({ res, message: "done" })
  }
)

export const resetPassword = asyncHandler(
  async (req, res, next) => {
    const { email, otp, password, confirmPassword } = req.body

    const user = await userModel.findOne(
      {
        email,
        freezedAt: { $exists: false },
        confirmEmail: { $exists: true },
        forgotCode: { $exists: true },
      }
    )


    if (!user) {
      return next(new Error("account not exist", { cause: 404 }));
    }

    if (! await compareHash({ plainText: otp, hashValue: user.forgotCode })) {
      return next(new Error("otp not valid", { cause: 400 }));
    }
    const hashPassword = await generateHash({ plainText: password })
    await userModel.updateOne({ email }, {
      $set: { password: hashPassword, changeLoginCredential: Date.now() },
      $push: { oldPasswords: user.password },
      $unset: { forgotCode: 1 },
      $inc: { __v: 1 }
    }, { new: true })

    return successResponse({ res, message: "done", data: user })
  }
)

export const logout = asyncHandler(
  async (req, res, next) => {

    console.log({ decoded: req.decoded });
    await RevokeTokenModel.create([{
      tokenId: req.decoded.jti,
      expiresAccessDate: new Date(req.decoded.exp * 1000),
      expiresRefreshDate: new Date((req.decoded.exp + 31536000) * 1000)
    }])

    return successResponse({ res, message: "done" })
  }
)

//for test
export const mongo = asyncHandler(
  async (req, res, next) => {

    const id = req.params.id

    console.log(id);

    const user = await userModel.updateOne({ _id: id },
      {
        $set: req.body,

      },
      {

      }
    )

    return successResponse({ res, message: "done", data: user });
  }
)