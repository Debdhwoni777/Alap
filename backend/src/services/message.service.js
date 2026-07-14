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
  const { chatId, content, image, replyToId } = body;

  const chat = await ChatModel.findOne({
    _id: chatId,
    participants: {
      $in: [userId],
    },
  });

  if (!chat) {
    throw new BadRequestException("Chat not found or unauthorized");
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

  let imageUrl;

  if (image) {
    const uploadRes = await cloudinary.uploader.upload(image);
    imageUrl = uploadRes.secure_url;
  }

  const newMessage = await MessageModel.create({
    chatId,
    sender: userId,
    content,
    image: imageUrl,
    replyTo: replyToId || null,
  });

  await newMessage.populate([
    { path: "sender", select: "name avatar" },
    {
      path: "replyTo",
      select: "content image sender",
      populate: {
        path: "sender",
        select: "name avatar",
      },
    },
  ]);

  chat.lastMessage = newMessage._id;
  await chat.save();

  // Emit new message to chat room
  emitNewMessageToChatRoom(userId, chatId, newMessage);

  // Emit updated last message to all participants
  const allParticipantIds = chat.participants.map((id) => id.toString());
  emitLastMessageToParticipants(allParticipantIds, chatId, newMessage);

  return {
    userMessage: newMessage,
    chat,
  };
};