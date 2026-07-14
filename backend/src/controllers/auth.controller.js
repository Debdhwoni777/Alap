import { asyncHandler } from "../middlewares/asyncHandler.middleware.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";
import { loginService, registerService } from "../services/auth.service.js";
import {
  clearJwtAuthCookie,
  setJwtAuthCookie,
} from "../utils/cookie.js";
import { HTTP_STATUS } from "../config/http.config.js";

export const registerController = asyncHandler(async (req, res) => {
  const body = registerSchema.parse(req.body);

  const user = await registerService(body);

  return setJwtAuthCookie({
    res,
    userId: user._id.toString(),
  })
    .status(HTTP_STATUS.CREATED)
    .json({
      message: "User created & logged in successfully",
      user,
    });
});

export const loginController = asyncHandler(async (req, res) => {
  const body = loginSchema.parse(req.body);

  const user = await loginService(body);

  return setJwtAuthCookie({
    res,
    userId: user._id.toString(),
  })
    .status(HTTP_STATUS.OK)
    .json({
      message: "User logged in successfully",
      user,
    });
});

export const logoutController = asyncHandler(async (req, res) => {
  return clearJwtAuthCookie(res).status(HTTP_STATUS.OK).json({
    message: "User logged out successfully",
  });
});

export const authStatusController = asyncHandler(async (req, res) => {
  return res.status(HTTP_STATUS.OK).json({
    message: "Authenticated User",
    user: req.user,
  });
});