import { asyncHandler } from "../middlewares/asyncHandler.middleware.js";
import { HTTP_STATUS } from "../config/http.config.js";
import {
  chatIdSchema,
  createChatSchema,
} from "../validators/chat.validator.js";
import {
  createChatService,
  getSingleChatService,
  getUserChatsService,
} from "../services/chat.service.js";

export const createChatController = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const body = createChatSchema.parse(req.body);

  const chat = await createChatService(userId, body);

  return res.status(HTTP_STATUS.OK).json({
    message: "Chat created or retrieved successfully",
    chat,
  });
});

export const getUserChatsController = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  const chats = await getUserChatsService(userId);

  return res.status(HTTP_STATUS.OK).json({
    message: "User chats retrieved successfully",
    chats,
  });
});

export const getSingleChatController = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const { id } = chatIdSchema.parse(req.params);

  const { chat, messages } = await getSingleChatService(id, userId);

  return res.status(HTTP_STATUS.OK).json({
    message: "User chats retrieved successfully",
    chat,
    messages,
  });
});