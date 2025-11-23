import nodemailer from 'nodemailer'
import path from 'path'
import { htmlBody } from './htmlBody.js';

export const sendEmail = async ({
    to = [],
    from = process.env.APP_EMAIL,
    cc = [],
    bcc = [],
    subject = "saraha",
    text = "",
    attachments = [],
    otp = "",
    sub
} = {}) => {

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.APP_EMAIL,
            pass: process.env.APP_PASSWORD,
        },
    });

    const info = await transporter.sendMail({
        from: `"Sarahah✌️" <${from}>`,
        to, //i can sent to multiple emails using , between emails or array of string emails
        cc, //"example email" // if i need to mention email
        bcc, //"example email" // if i need to mention email but not saw by others
        subject,
        text, // plain‑text body
        html: htmlBody(otp,sub), // HTML body
        attachments,
    });
    console.log("Message sent:", info.messageId);
};