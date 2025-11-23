import { Router } from "express";
import * as messageService from "../message/message.service.js"
import * as messageValidation from "./message.validation.js";
import { cloudFileUpload } from "../../utils/multer/cloud.multer.js";
import { fileValidators } from "../../utils/multer/local.multer.js";
import { validation } from "../../middleware/validation.middleware.js";
import { authentication } from "../../middleware/authentication.middleware.js";
const router = Router({
    caseSensitive: true,
    // strict: true //used to distinguish /route and /route/
});

router.post("/:receiverId",
    cloudFileUpload({ fileValidation: fileValidators.image }).array("attachments"),
    validation(messageValidation.sendMessage),
    messageService.sendMessage
)

router.post("/:receiverId/sender",
    authentication(),
    cloudFileUpload({ fileValidation: fileValidators.image }).array("attachments"),
    validation(messageValidation.sendMessage),
    messageService.sendMessage
)


router.get("/list",
    authentication(),
    messageService.listMessages
)


router.get("/:messageId",
    authentication(),
    validation(messageValidation.getMessage),
    messageService.getMessage
)

router.patch("/freeze/:messageId",
    authentication(),
    validation(messageValidation.freezeMessage),
    messageService.freezeMessage
)

router.patch("/restore/:messageId",
    authentication(),
    validation(messageValidation.freezeMessage),
    messageService.restoreMessage
)
export default router;