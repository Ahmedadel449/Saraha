import { roleEnum } from "../../db/models/user.model.js";

export const endpoints = {
    profile: [roleEnum.user],
    shareProfile:[roleEnum.user]
}