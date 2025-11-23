import { Router } from "express";
import * as authService from "../auth/auth.service.js"
import { authentication } from "../../middleware/authentication.middleware.js";
import { tokenTypeEnum } from "../../utils/security/token.security.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as authValidation from "./auth.validation.js";
const router = Router();

router.post("/signup",
    validation(authValidation.signupValidationSchema),
    authService.signup
);

router.post("/signup/gmail",
    validation(authValidation.signupWithGmailValidationSchema),
    authService.signupWithGmail
);

router.patch('/confirm-email',
    validation(authValidation.confirmEmailValidationSchema),
    authService.confirmEmail
);

router.patch('/resend-confirm-otp',
    validation(authValidation.resendConfirmOptValidationSchema),
    authService.resendConfirmOtp
);

router.post(
    "/login",
    validation(authValidation.loginValidationSchema),
    authService.login
);

router.post('/login/gmail',
    validation(authValidation.signupValidationSchema),
    authService.loginWithGmail
);

router.get('/get-new-access-token',
    authentication({ tokenType: tokenTypeEnum.refresh }),
    authService.getNewAccessToken
);

export default router;