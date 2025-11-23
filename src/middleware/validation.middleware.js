import { Types } from "mongoose";
import { asyncHandler } from "../utils/response.js";
import joi from 'joi'

export const generalFields = {
    fullName: joi.string().min(2).max(20).messages({
        "string.max": "max length is 20 char",
        "string.min": "min length is 2 ",
        "any.required": "fullName is mandatory",
        "string.empty": "empty value not allowed",
    }),
    email: joi.string().email({
        minDomainSegments: 2,
        maxDomainSegments: 3,
        tlds: { allow: ["com", "net"] },
    }),
    password: joi.string().pattern(
        new RegExp(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/
        )
    ),
    confirmPassword: joi.string().valid(joi.ref("password")),
    phone: joi.string().pattern(new RegExp(/^(002|\+2)?01[0125][0-9]{8}$/)),
    lang: joi.string().valid("en", "ar"),
    otp: joi.string().pattern(new RegExp(/^\d{6}$/)),
    id: joi.string().custom((value, helper) => {
        return Types.ObjectId.isValid(value)
            ? true
            : helper.message("Invalid userId");
    }),
}   

export const validation = (schema) => {
    return asyncHandler(
        async (req, res, next) => {
            // console.log({file:req.file});
            
            let validationErrors = [];
            for (const key of Object.keys(schema)) {
                const validationResult = schema[key].validate(req[key], { abortEarly: false });
                if (validationResult.error) {
                    validationErrors.push({ key, details: validationResult.error.details });
                }
            }
            if (validationErrors.length) {
                return res.status(404).json({ validationErrors });
                // return next(new Error(validationErrors, { cause: 404 }));
            }
            return next()
        }
    )
}