
import { DateNow, providerEnum, userModel } from "../../db/models/user.model.js";
import { asyncHandler, successResponse } from "../../utils/response.js";
import { compareHash, generateHash } from "../../utils/security/hash.security.js";
import { generateEncription } from "../../utils/security/encryption.security.js";
import { generateLoginToken, generateToken, getSignatures, tokenKeyEnum } from "../../utils/security/token.security.js";
import { OAuth2Client } from 'google-auth-library';
import { customAlphabet ,nanoid  } from 'nanoid'
import { emailEvent } from "../../utils/events/email.event.js";
import { getRemainingTime } from "../../utils/email/getTime.js";


//system authentication
export const signup = asyncHandler(
  async (req, res, next) => {
    const { fullName, email, password, phone } = req.body;

    if (await userModel.findOne({ email })) {
      return next(new Error("Email is exist try anther", { cause: 409 }))
    }

    const hashPassword = await generateHash({ plainText: password })
    const encPhone = await generateEncription({ plainText: phone })
    const otp = customAlphabet("0123456789", 6)();
    const hashOtp = await generateHash({ plainText: otp });

    const [user] = await userModel.create([{
      fullName,
      email,
      password: hashPassword,
      phone: encPhone,
      confirmEmailOtp: {
        otp: hashOtp,
        expireIn: DateNow() + (1000 * 60 * 30),
      }
    }]);

    //mail
    emailEvent.emit("sendConfirmEmail", {
      to: email,
      subject: "confirm your email",
      sub: "confirm your email",
      otp,
    });

    successResponse({ res, message: "done", status: 201, data: user })
  }
)

export const login = asyncHandler(
  async (req, res, next) => {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email, provider: providerEnum.system });

    if (!user) {
      return next(new Error("in valid login data", { cause: 404 }))
    }
    if (!user.confirmEmail) {
      return next(new Error("please confirm your email", { cause: 400 }));
    }

    if (! await compareHash({ plainText: password, hashValue: user.password })) {
      return next(new Error("in valid login data", { cause: 404 }))
    }

    // token
    const data = await generateLoginToken(user);

    return successResponse({ res, message: "done", status: 200, data })
  }
)

export const confirmEmail = asyncHandler(
  async (req, res, next) => {
    const { email, otp } = req.body;
    const user = await userModel.findOne({
      email,
      provider: providerEnum.system,
      confirmEmail: { $exists: false },
      "confirmEmailOtp.otp": { $exists: true },
    });

    if (!user) {
      return next(new Error("in valid account", { cause: 404 }))
    }
    if (user.confirmEmailOtp.expireIn < DateNow()) {
      return next(new Error("otp expired", { cause: 404 }))
    }

    if (! await compareHash({ plainText: otp, hashValue: user.confirmEmailOtp.otp })) {
      return next(new Error("in valid otp", { cause: 404 }))
    }

    const updatedUser = await userModel.updateOne(
      { email },
      {
        $set: { confirmEmail: DateNow() },
        $unset: { confirmEmailOtp: 1 },
      },
      {
        runValidators: true,
        new: true,
      }
    );

    return successResponse({ res, message: "done", status: 200, data: updatedUser })
  }
)

export const resendConfirmOtp = asyncHandler(
  async (req, res, next) => {
    const { email } = req.body;

    const user = await userModel.findOne({
      email,
      provider: providerEnum.system,
      confirmEmail: { $exists: false },
    });

    if (!user) {
      return next(new Error("in valid account", { cause: 404 }))
    }

    if (user.confirmEmailOtp.counterTimer > DateNow()) {
      const { minutes, seconds } = getRemainingTime(new Date(user.confirmEmailOtp.counterTimer).getTime());
      return next(
        new Error(
          `Please try again in ${minutes} minute and ${seconds} second.`,
          { cause: 404 }
        )
      )
    }

    if (user.confirmEmailOtp.counter > 4) {
      await userModel.updateOne(
        { email },
        {
          $set: {
            confirmEmailOtp: {
              counterTimer: DateNow() + 5 * 60 * 1000,
              counter: 0,
            },
          },
        },
        {
          runValidators: true,
          new: true,
        }
      );
      const { minutes, seconds } = getRemainingTime(user.confirmEmailOtp.counterTimer);
      return next(new Error(`You have reached the maximum number of OTP resends. Please try again in 3 minute`, { cause: 404 })
      );

    }

    const otp = customAlphabet("0123456789", 6)();
    const hashOtp = await generateHash({ plainText: otp });

    const updatedUser = await userModel.updateOne(
      { email },
      {
        $set: {
          confirmEmailOtp: {
            otp: hashOtp,
            expireIn: DateNow() + 1000 * 60 * 30,
            counter: user.confirmEmailOtp.counter + 1,
          },
        },
      },
      {
        runValidators: true,
        new: true,
      }
    );

    //mail
    emailEvent.emit("sendConfirmEmail", {
      to: email,
      subject: "confirm your email",
      otp,
    });

    return successResponse({ res, message: "done", status: 200 })
  }
)

export const getNewAccessToken = asyncHandler(async (req, res, next) => {
  const data = await generateLoginToken(req.user);
  return successResponse({
    res,
    message: "done",
    status: 200,
    data,
  });
});

//google auth

  //helper methods
async function verify(idToken) {
  const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.WEB_CLIENT_ID.split(','),  // Specify the WEB_CLIENT_ID of the app that accesses the backend
    // Or, if multiple clients access the backend:
    //[WEB_CLIENT_ID_1, WEB_CLIENT_ID_2, WEB_CLIENT_ID_3]
  });
  const payload = ticket.getPayload();
  const userid = payload['sub'];
  return payload;
}

export const signupWithGmail = asyncHandler(async (req, res, next) => {
  const { idToken } = req.body;

  const { name, email, email_verified, picture } = await verify(idToken);
  if (!email_verified) {
    return next(new Error("email is not verified", { cause: 400 }));
  }
  const checkUser = await userModel.findOne({ email })
  console.log(checkUser);

  if (checkUser) {
    return next(new Error("user is exist", { cause: 409 }))
  }

  const user = await userModel.create([{
    fullName: name,
    email,
    picture,
    provider: providerEnum.google,
    confirmEmail: DateNow()
  }]);
  return successResponse({
    res,
    message: "done",
    status: 201,
    data: { user },
  });
});

export const loginWithGmail = asyncHandler(
  async (req, res, next) => {

    const { idToken } = req.body;
    const { email, email_verified } = await verify(idToken);
    if (!email_verified) {
      return next(new Error("email is not verified", { cause: 400 }));
    }
    const user = await userModel.findOne({
      email,
      provider: providerEnum.google,
    });

    if (!user) {
      return next(new Error("in valid login data or provider", { cause: 404 }))
    }

    // token
    const data = await generateLoginToken(user);
    return successResponse({ res, message: "done", status: 200, data })
  }
)

/* "payload": {
            "iss": "https://accounts.google.com",
            "azp": "667756195008-rjssr54kfttckansc29g536supr67c6v.apps.googleusercontent.com",
            "aud": "667756195008-rjssr54kfttckansc29g536supr67c6v.apps.googleusercontent.com",
            "sub": "109932130295091737234",
            "email": "ahmedadel845414@gmail.com",
            "email_verified": true,
            "nbf": 1753818109,
            "name": "ahmed adel",
            "picture": "https://lh3.googleusercontent.com/a/ACg8ocKPwABVN00MBRcD6apq0fFNNmig2-xIQtFoxPfPlXah04fNRclY=s96-c",
            "given_name": "ahmed",
            "family_name": "adel",
            "iat": 1753818409,
            "exp": 1753822009,
            "jti": "3e96a96a1fab6625f64b579b5cb2f981aee8d107"
        }

*/
