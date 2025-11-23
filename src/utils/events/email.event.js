import { EventEmitter } from "node:events";
import { sendEmail } from "../email/send.email.js";

export const emailEvent = new EventEmitter();

emailEvent.on("sendConfirmEmail", async (data) => {

    const result = await sendEmail(data).catch((err) => {
        console.log("Error occurred while sending email:", err);
    })
        
})


emailEvent.on("forgotPassword", async (data) => {
    
    const result = await sendEmail(data).catch((err) => {
        console.log("Error occurred while sending email:", err);
    })
        
})
