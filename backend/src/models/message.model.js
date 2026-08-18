import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    chatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
    },

    // Ciphertext only. The server never receives plaintext.
    content: {
      type: String,
      default: null,
    },

    contentIv: {
      type: String,
      default: null,
    },

    image: {
      type: String,
      default: null,
    },

    imageIv: {
      type: String,
      default: null,
    },

    imageMime: {
      type: String,
      default: null,
    },

    senderPublicKey: {
      type: Object,
      default: null,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const MessageModel = mongoose.model("Message", messageSchema);

export default MessageModel;