import cron from 'node-cron';
import { RevokeTokenModel } from '../../db/models/revoke.token.model.js';

const task = async() => {
    const data = await RevokeTokenModel.deleteMany({ expiresAccessDate: { $lt: Math.floor(Date.now()) } });
    console.log({ message: 'Expired revoked tokens cleaned up',data });
    
}

export const tokenCronTask = cron.schedule('0 0 * * *', task);