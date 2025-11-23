import joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";


export const signupValidationSchema = {
    body: joi
        .object()
        .keys({
            fullName: generalFields.fullName.required(),
            email: generalFields.email.required(),
            password: generalFields.password.required(),
            confirmPassword: generalFields.confirmPassword.required(),
            phone: generalFields.phone
        }).required(),

    query: joi.object().keys({
        lang: generalFields.lang,
    }),
};

export const loginValidationSchema =
{
    body: joi.object().keys({
        email: generalFields.email.required(),
        password: generalFields.password.required(),
    }).required()
}

export const confirmEmailValidationSchema = {
    body: joi
        .object()
        .keys({
            email: generalFields.email.required(),
            otp: generalFields.otp.required(),
        })
        .required(),
};
export const resendConfirmOptValidationSchema = {
    body: joi
        .object()
        .keys({
            email: generalFields.email.required(),
        })
        .required(),
};


export const signupWithGmailValidationSchema = {
    body: joi
        .object()
        .keys({
            idToken: joi.string().required(),
        })
        .required(),
};