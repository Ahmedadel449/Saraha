import joi from "joi";
import { Types } from "mongoose";
import { generalFields } from "../../middleware/validation.middleware.js";
import { genderEnum } from "../../db/models/user.model.js";
import { fileValidators } from "../../utils/multer/local.multer.js";

export const shareProfile = {
    params: joi.object().keys({
        userId: generalFields.id.required(),
    }).required()
}


export const updateProfile = {
    body: joi
        .object()
        .keys({
            firstName: generalFields.fullName,
            lastName: generalFields.fullName,
            phone: generalFields.phone,
            gender: joi.string().valid(...Object.values(genderEnum)),
        })
}

export const freezeAccount = {
    params: joi.object().keys({
        userId: generalFields.id
    })
}

export const restoreAccount = {
    params: joi.object().keys({
        userId: generalFields.id
    })
}

export const deleteAccount = {
    params: joi.object().keys({
        userId: generalFields.id
    })
}

export const updatePassword = {
    body: joi.object().keys({
        oldPassword: generalFields.password.required(),
        password: generalFields.password.not(joi.ref("oldPassword")).required(),
        confirmPassword: generalFields.password.required(),
    })
}

export const sendPasswordOTP = {
    body: joi.object().keys({
        email: generalFields.email.required(),
    })
}

export const verfiyPasswordOTP = {
    body: joi.object().keys({
        email: generalFields.email.required(),
        otp: generalFields.otp.required(),
    })
}

export const resetPassword = {
    body: joi.object().keys({
        email: generalFields.email.required(),
        otp: generalFields.otp.required(),
        password: generalFields.password.required(),
        confirmPassword: generalFields.confirmPassword.required(),
    })
}

export const profileImage = {
    file: joi.object().keys({
        fieldname: joi.string().valid('attachment').required(),
        originalname: joi.string().required(),
        encoding: joi.string().required(),
        mimetype: joi.string().valid(...fileValidators.image).required(),
        finalPath: joi.string(),
        destination: joi.string().required(),
        filename: joi.string().required(),
        path: joi.string().required(),
        size: joi.number().max(5 * 1024 * 1024).required(), // 5MB
    }).required()
}

export const profileCoverImage = {
    files: joi.array().items(
        joi.object().keys({
        fieldname: joi.string().valid('cover').required(),
        originalname: joi.string().required(),
        encoding: joi.string().required(),
        mimetype: joi.string().valid(...fileValidators.image).required(),
        finalPath: joi.string(),
        destination: joi.string().required(),
        filename: joi.string().required(),
        path: joi.string().required(),
        size: joi.number().max(5 * 1024 * 1024).required(), // 5MB
    }).required()
    ).min(1).max(3).required()
}