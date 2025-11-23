import { Router } from "express";
import * as userService from "../user/user.service.js"
import { authentication, authorization } from "../../middleware/authentication.middleware.js";
import { endpoints } from "./authorization.user.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as userValidation from "./user.validation.js";
import { fileValidators, localFileUpload } from "../../utils/multer/local.multer.js";
import { cloudFileUpload } from "../../utils/multer/cloud.multer.js";


const router = Router();

router.get(
    "/",
    authentication(),
    authorization(endpoints.profile),
    userService.profile
);

router.get(
    "/profile",
    authentication(),
    userService.profile
);

router.get(
    "/:userId/profile",
    validation(userValidation.shareProfile),
    userService.shareProfile
);


router.patch("/",
    validation(userValidation.updateProfile),
    authentication(),
    userService.updataProfile)

router.delete("{/:userId}/freeze",
    validation(userValidation.freezeAccount),
    authentication(),
    userService.freezeAccount)

router.patch("{/:userId}/restore",
    validation(userValidation.restoreAccount),
    authentication(),
    userService.restoreAccount)

router.delete("{/:userId}/delete",
    validation(userValidation.deleteAccount),
    authentication(),
    userService.deleteAccount)

router.patch("/password",
    validation(userValidation.updatePassword),
    authentication(),
    userService.updatePassword)

router.patch("/sendPasswordOTP",
    validation(userValidation.sendPasswordOTP),
    userService.sendPasswordOTP)

router.patch("/verfiyPasswordOTP",
    validation(userValidation.verfiyPasswordOTP),
    userService.verfiyPasswordOTP)

router.patch("/resetPassword",
    validation(userValidation.resetPassword),
    userService.resetPassword)

    //local file upload
// router.patch("/image",
//     authentication(),
//     localFileUpload({ customPath: "user", fileValidation: fileValidators.image }).single('attachment'), //multer is responsible for handling multipart/form-data to convert it from buffer to file
//     validation(userValidation.profileImage),
//     userService.profileImage
// )

//cloud file upload
router.patch("/image",
    authentication(),
    cloudFileUpload({ fileValidation: fileValidators.image }).single('attachment'), //multer is responsible for handling multipart/form-data to convert it from buffer to file   
    validation(userValidation.profileImage),
    userService.profileImage
)

router.patch("/coverImage",
    authentication(),
    cloudFileUpload({ fileValidation: fileValidators.image }).array('cover'),
    validation(userValidation.profileCoverImage),
    userService.profileCoverImage
)

router.post("/logout", authentication(), userService.logout)


router.post("/mongo/:id", userService.mongo)



export default router;
