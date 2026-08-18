import { Router } from "express";
import { passportAuthenticateJwt } from "../config/passport.config.js";
import { getUsersController, setE2EEPublicKeyController } from "../controllers/user.controller.js";

const userRoutes = Router()
  .use(passportAuthenticateJwt)
  .get("/all", getUsersController)
  .post("/e2ee/public-key", setE2EEPublicKeyController);

export default userRoutes;