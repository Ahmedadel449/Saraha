import joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";
import { fileValidators } from "../../utils/multer/local.multer.js";

export const sendMessage = {
    params: joi.object().required().keys({
        receiverId: generalFields.id.required(),
    }),
    body: joi.object().keys({
        content: joi.string().min(2).max(20000)
    }).required(),
    files: joi.array().items(
        joi.object().keys({
            fieldname: joi.string().valid('attachments').required(),
            originalname: joi.string().required(),
            encoding: joi.string().required(),
            mimetype: joi.string().valid(...fileValidators.image).required(),
            finalPath: joi.string(),
            destination: joi.string().required(),
            filename: joi.string().required(),
            path: joi.string().required(),
            size: joi.number().max(5 * 1024 * 1024).required(), // 5MB
        })
    ).min(0).max(2)
}
export const getMessage = {
    params: joi.object().required().keys({
        messageId: generalFields.id.required(),
    }),
}
export const freezeMessage = {
    params: joi.object().required().keys({
        messageId: generalFields.id.required(),
    }),
}