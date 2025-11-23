import CryptoJS from "crypto-js"

export const generateEncription = async ({plainText = "" , secretKey = process.env.ENC_SECRET }={})=>{
  
  return CryptoJS.AES.encrypt(plainText,secretKey).toString()
}

export const decryptEncription = async ({cipher ="" , secretKey = process.env.ENC_SECRET }={})=>{
  return CryptoJS.AES.decrypt(cipher,secretKey).toString(CryptoJS.enc.Utf8)
}