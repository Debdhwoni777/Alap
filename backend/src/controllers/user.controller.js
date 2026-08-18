import { asyncHandler } from "../middlewares/asyncHandler.middleware.js";
import { HTTP_STATUS } from "../config/http.config.js";
import UserModel from "../models/user.model.js";
import { getUsersService } from "../services/user.service.js";

export const getUsersController = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  const users = await getUsersService(userId);

  return res.status(HTTP_STATUS.OK).json({
    message: "Users retrieved successfully",
    users,
  });
});

export const setE2EEPublicKeyController = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const { publicKey } = req.body || {};

  if (!publicKey || typeof publicKey !== "object") {
    return res.status(400).json({ message: "A valid E2EE public key is required" });
  }

  const user = await UserModel.findByIdAndUpdate(
    userId,
    { e2eePublicKey: publicKey },
    { new: true, runValidators: true },
  ).select("-password");

  return res.status(HTTP_STATUS.OK).json({
    message: "E2EE public key saved",
    user,
  });
});
