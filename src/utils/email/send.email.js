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
        from: `"Saraha App" <${from}>`,
        to, 
        cc, 
        bcc, 
        subject,
        text, 
        html: htmlBody(otp,sub), 
        attachments,
    });
    console.log("Message sent:", info.messageId);
};