import { MessageModel } from "../../db/models/message.model.js";
import { roleEnum, userModel } from "../../db/models/user.model.js";
import { uploadFiles } from "../../utils/multer/cloudinary.js";
import { asyncHandler, successResponse } from "../../utils/response.js";


export const sendMessage = asyncHandler(
    async (req, res, next) => {

        if (!req.body.content && !req.files) {
            return next(new Error("content or attachments required", { cause: 400 }))
        }

        const receiverId = req.params.receiverId;
        if (! await userModel.findOne({
            _id: receiverId,
            freezedAt: { $exists: false },
            confirmEmail: { $exists: true }
        })) {
            return next(new Error("in valid receiver user", { cause: 404 }))
        }
        const attachments = await uploadFiles({ files: req.files, path: `message/${receiverId}` });

        const message = await MessageModel.create({
            content: req.body.content,
            attachments: attachments,
            receiverId,
            senderId: req.user?._id,
        })



        return successResponse({ res, message: "message sent successfully" })
    }
)

export const getMessage = asyncHandler(
    async (req, res, next) => {


        const messageId = req.params.messageId;

        const message = await MessageModel.findOne({
            _id: messageId,
            receiverId: req.user._id,
            freezedAt: { $exists: false },

        })



        return successResponse({ res, data: message })
    }
)

export const listMessages = asyncHandler(
    async (req, res, next) => {
        console.log(req.user._id);

        const messages = await MessageModel.find({
            receiverId: req.user._id,
            freezedAt: { $exists: false },
        })



        return successResponse({ res, data: messages })
    }
)

export const freezeMessage = asyncHandler(
    async (req, res, next) => {
        const { messageId } = req.params

        const message = await MessageModel.findOne({
            _id: messageId,
            receiverId: req.user._id,
        })
        if (!message && req.user.role !== roleEnum.admin) {
            return next(new Error("not authorized account", { cause: 403 }));
        }

        const updatedMessage = await MessageModel.updateOne(
            {
                _id: messageId,
                freezedAt: { $exists: false },
            },
            {
                $set: { freezedAt: Date.now(), freezedBy: req.user._id },
                $unset: { restoredBy: 1 },
                $inc: { __v: 1 }
            },
        )

        return updatedMessage.matchedCount ? successResponse({ res, message: "done", data: updatedMessage })
            : next(new Error("message already freezed or not found", { cause: 404 }));

    }
)

export const restoreMessage = asyncHandler(
    async (req, res, next) => {
        const { messageId } = req.params

        const message = await MessageModel.findOne({
            _id: messageId,
            receiverId: req.user._id,
        })
        if (!message && req.user.role !== roleEnum.admin) {
            return next(new Error("not authorized account", { cause: 403 }));
        }


        const updatedMessage = await MessageModel.updateOne(
            {
                _id: messageId,
                freezedAt: { $exists: true }
            },
            {
                $set: { restoredBy: req.user._id },
                $unset: { freezedAt: 1, freezedBy: 1 },
                $inc: { __v: 1 }
            },
        )

        return updatedMessage.matchedCount ? successResponse({ res, message: "done", data: updatedMessage })
            : next(new Error("message not freezed", { cause: 404 }));

    }
)
