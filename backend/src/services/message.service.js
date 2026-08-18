import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.config.js";
import ChatModel from "../models/chat.model.js";
import MessageModel from "../models/message.model.js";
import UserModel from "../models/user.model.js";
import { BadRequestException, NotFoundException } from "../utils/app-error.js";
import {
  emitLastMessageToParticipants,
  emitNewMessageToChatRoom,
} from "../lib/socket.js";

export const sendMessageService = async (userId, body) => {
  const {
    chatId,
    content,
    contentIv,
    image,
    imageIv,
    imageMime,
    senderPublicKey,
    replyToId,
  } = body;

  const chat = await ChatModel.findOne({
    _id: chatId,
    participants: { $in: [userId] },
  });

  if (!chat) {
    throw new BadRequestException("Chat not found or unauthorized");
  }

  if (!senderPublicKey) {
    throw new BadRequestException("Missing E2EE sender public key");
  }

  if (replyToId) {
    const replyMessage = await MessageModel.findOne({
      _id: replyToId,
      chatId,
    });

    if (!replyMessage) {
      throw new NotFoundException("Reply message not found");
    }
  }

  // Encrypted image data stays ciphertext-only. It is stored as an envelope.
  // For production, this can be moved to encrypted object storage.
  const imageUrl = image || null;

  const newMessage = await MessageModel.create({
    chatId,
    sender: userId,
    content: content || null,
    contentIv: contentIv || null,
    image: imageUrl,
    imageIv: imageIv || null,
    imageMime: imageMime || null,
    senderPublicKey,
    replyTo: replyToId || null,
  });

  await newMessage.populate([
    { path: "sender", select: "name avatar e2eePublicKey" },
    {
      path: "replyTo",
      select:
        "content contentIv image imageIv imageMime sender senderPublicKey createdAt",
      populate: {
        path: "sender",
        select: "name avatar e2eePublicKey",
      },
    },
  ]);

  chat.lastMessage = newMessage._id;
  await chat.save();

  emitNewMessageToChatRoom(userId, chatId, newMessage);
  const allParticipantIds = chat.participants.map((id) => id.toString());
  emitLastMessageToParticipants(allParticipantIds, chatId, newMessage);

  return {
    userMessage: newMessage,
    chat,
  };
};
