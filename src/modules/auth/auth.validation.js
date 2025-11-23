
/*
  1- joi stop in first error 
      if i need to allow all error add abortEarly: false to validate(req.body, {abortEarly: false,});
  3- use .empty('') to allow empty string not work with required()
  4- use .required() to make sure that the field is required
  5- use .optional() to make sure that the field is optional
  6- use .default() to set a default value if the field is empty not work with required()
  7- use .messages() to set a custom message for each error 
    ex: .messages({
      "string.max": "max length is 20 char",
      "string.min": "min length is 2 "}) 

  8- use .case("upper") or .case("lower") to convert the field to upper or lower case 
    also we ca use .uppercase() or .lowercase() to convert the field to uppercase or lowercase
    that is not return error 
  9-use .alphanum() to allow only alphanumeric(char + number *not special char) characters
  10- use .valid() to allow only specific values
  
  ###### email 
  1- minDomainSegments - number of segments required for the domain. The default setting excludes single segment domains such as example@io which is a valid email but very uncommon. Defaults to 2.
  2- tlds :{allow:["com","net"]} to allow just .com and .net tlds


  // .options({ allowUnknown: true }) if i need to allow unknown keys
*/

import joi from "joi";
import { Query } from "mongoose";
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
        })
        .required(),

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