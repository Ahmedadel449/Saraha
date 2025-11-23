import jwt from "jsonwebtoken";
import { roleEnum, userModel } from "../../db/models/user.model.js";
import { nanoid } from "nanoid";
import { RevokeTokenModel } from "../../db/models/revoke.token.model.js";
export const tokenKeyEnum = { system: "System", bearer: "Bearer" }
export const tokenTypeEnum = { access: "access", refresh: "refresh" }

export const generateToken = async ({
    payload = {},
    secretKey = process.env.USER_ACCESS_TOKEN_SIGNATURE,
    options = { expiresIn: 30 * 60 },
} = {}) => {
    return await jwt.sign(payload, secretKey, options);
};


export const verifyToken = async ({
    authorization = "",
    secretKey = process.env.USER_ACCESS_TOKEN_SIGNATURE,
} = {}) => {
    return await jwt.verify(authorization, secretKey);
};


export const getSignatures = async ({ signatureLevel = tokenKeyEnum.bearer } = {}) => {

    let signatures = {
        accessSignature: "",
        refreshSignature: "",
    };
    switch (signatureLevel) {
        case tokenKeyEnum.system:
            signatures.accessSignature = process.env.ADMIN_ACCESS_TOKEN_SIGNATURE;
            signatures.refreshSignature = process.env.ADMIN_REFRESH_TOKEN_SIGNATURE;
            break;
        default:
            signatures.accessSignature = process.env.USER_ACCESS_TOKEN_SIGNATURE;
            signatures.refreshSignature = process.env.USER_REFRESH_TOKEN_SIGNATURE;
            break;
    }
    return signatures;
}


export const decodedToken = async ({ authorization = "", tokenType = tokenTypeEnum.access, next } = {}) => {
    const [tokenKey, token] = authorization.split(" ");
    console.log({ tokenKey, token });

    if (!token || !tokenKey) {
        return next(new Error("Invalid Token parts", { cause: 400 }))
    }
    let signatures = await getSignatures({
        signatureLevel: tokenKey
    })

    console.log({ tokenType, signatures });

    const decoded = await verifyToken({
        authorization: token,
        secretKey:
            tokenType === tokenTypeEnum.access ? signatures.accessSignature : signatures.refreshSignature
    });

    console.log(decoded);

    if (await RevokeTokenModel.findOne({ tokenId: decoded.jti })) {
        return next(new Error("revoked token you are logout from this device", { cause: 401 }))
    }

    const user = await userModel.findById(decoded._id)

    if (!user) {
        return next(new Error("not register account", { cause: 404 }))
    }

    if (user.changeLoginCredential && decoded.iat * 1000 < new Date(user.changeLoginCredential).getTime()) {
        return next(new Error("old login credentials", { cause: 404 }))

    }

    return { user, decoded };
}


export async function generateLoginToken(user) {

    const signatures = await getSignatures({
        signatureLevel:
            user.role == roleEnum.admin ? tokenKeyEnum.system : tokenKeyEnum.bearer
    });
    const tokenId = nanoid()
    const access_token = await generateToken({
        payload: { _id: user._id, isLogIn: true },
        secretKey: signatures.accessSignature,
        options: {
            expiresIn: 60 * 60,
            jwtid: tokenId
        },
    });
    const refresh_token = await generateToken({
        payload: { _id: user._id, isLogIn: true },
        secretKey: signatures.refreshSignature,
        options: {
            expiresIn: 30 * 60 * 24 * 365,
            jwtid: tokenId
        },
    });

    const data = {
        access_token,
        refresh_token,
    };
    return data;
}