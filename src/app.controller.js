import express from "express";
import authController from "./modules/auth/auth.controller.js"
import userController from "./modules/user/user.controller.js"
import messageController from "./modules/message/message.controller.js"
import stablishDataBaseConnection from "./db/connection.db.js";
import { globalErrorHandling } from "./utils/response.js";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import dotenv from "dotenv";
import path from "path";
import { tokenCronTask } from "./utils/cronJop/token.cronJop.js";
dotenv.config({ path: path.join('./src/config/.env.dev') });

async function bootstrap() {



  const app = express();
  const port = process.env.PORT || 5000;
  //convert buffer data
  app.use(express.json());

  //database connection
  stablishDataBaseConnection();

  //cors
  // var whitelist = process.env.CORS_WHITELIST?.split(",") || [];
  // var corsOptions = {
  //   origin: function (origin, callback) {
  //     if (whitelist.indexOf(origin) !== -1) {
  //       callback(null, true)
  //     } else {
  //       callback(new Error('Not allowed by CORS'))
  //     }
  //   }
  // }

  app.use(cors());

  //morgan
  app.use(morgan("common"));

  //helmet
  app.use(helmet())

  //start cron job
  tokenCronTask.start();

  // global routing
  app.use('/auth', authController);
  app.use('/user', userController);
  app.use('/message', messageController);
  app.get('/', (req, res, next) => {
    res.json({ message: "home" })
  })

  app.use('/uploads', express.static(path.resolve('./src/uploads')));

  //SEND MAIL

  app.all('{/*dummy}', (req, res, next) => {
    res.json({ message: "invalid route" })
  })

  // global error handling (express middleware)
  app.use(globalErrorHandling)
  
  return app.listen(port, () => {
    console.log(`server is running in port ${port}`);
  })

}
export default bootstrap;


