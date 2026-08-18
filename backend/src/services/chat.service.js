import { emitNewChatToParticpants } from "../lib/socket.js";
import ChatModel from "../models/chat.model.js";
import MessageModel from "../models/message.model.js";
import UserModel from "../models/user.model.js";
import { BadRequestException, NotFoundException } from "../utils/app-error.js";

export const createChatService = async (userId, body) => {
  const { participantId, isGroup, participants, groupName } = body;

  let chat;
  let allParticipantIds = [];

  if (isGroup && participants?.length && groupName) {
    allParticipantIds = [userId, ...participants];

    chat = await ChatModel.create({
      participants: allParticipantIds,
      isGroup: true,
      groupName,
      createdBy: userId,
    });
  } else if (participantId) {
    const otherUser = await UserModel.findById(participantId);

    if (!otherUser) {
      throw new NotFoundException("User not found");
    }

    allParticipantIds = [userId, participantId];

    const existingChat = await ChatModel.findOne({
      participants: {
        $all: allParticipantIds,
        $size: 2,
      },
    }).populate("participants", "name avatar e2eePublicKey");

    if (existingChat) {
      return existingChat;
    }

    chat = await ChatModel.create({
      participants: allParticipantIds,
      isGroup: false,
      createdBy: userId,
    });
  }

  // Populate participants
  const populatedChat = await chat?.populate(
    "participants",
    "name avatar isAI e2eePublicKey"
  );

  const participantIdStrings = populatedChat?.participants?.map((participant) =>
    participant._id.toString()
  );

  // Emit new chat to all participants
  emitNewChatToParticpants(participantIdStrings, populatedChat);

  return chat;
};

export const getUserChatsService = async (userId) => {
  const chats = await ChatModel.find({
    participants: {
      $in: [userId],
    },
  })
    .populate("participants", "name avatar e2eePublicKey")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "name avatar",
      },
    })
    .sort({ updatedAt: -1 });

  return chats;
};

export const getSingleChatService = async (chatId, userId) => {
  const chat = await ChatModel.findOne({
    _id: chatId,
    participants: {
      $in: [userId],
    },
  }).populate("participants", "name avatar e2eePublicKey");

  if (!chat) {
    throw new BadRequestException(
      "Chat not found or you are not authorized to view this chat"
    );
  }

  const messages = await MessageModel.find({ chatId })
    .populate("sender", "name avatar")
    .populate({
      path: "replyTo",
      select: "content contentIv image imageIv imageMime sender senderPublicKey createdAt",
      populate: {
        path: "sender",
        select: "name avatar",
      },
    })
    .sort({ createdAt: 1 });

  return {
    chat,
    messages,
  };
};

export const validateChatParticipant = async (chatId, userId) => {
  const chat = await ChatModel.findOne({
    _id: chatId,
    participants: {
      $in: [userId],
    },
  });

  if (!chat) {
    throw new BadRequestException("User is not a participant in this chat");
  }

  return chat;
};