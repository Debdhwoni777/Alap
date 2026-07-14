import { asyncHandler } from "../middlewares/asyncHandler.middleware.js";
import { HTTP_STATUS } from "../config/http.config.js";
import { getUsersService } from "../services/user.service.js";

export const getUsersController = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  const users = await getUsersService(userId);

  return res.status(HTTP_STATUS.OK).json({
    message: "Users retrieved successfully",
    users,
  });
});