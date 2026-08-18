import { z } from "zod";

export const sendMessageSchema = z
  .object({
    chatId: z.string().trim().min(1),
    content: z.string().trim().optional(),
    contentIv: z.string().trim().optional(),
    image: z.string().trim().optional(),
    imageIv: z.string().trim().optional(),
    imageMime: z.string().trim().optional(),
    senderPublicKey: z.record(z.string(), z.any()).optional(),
    replyToId: z.string().trim().optional(),
  })
  .refine((data) => data.content || data.image, {
    message: "Encrypted content or encrypted image must be provided",
    path: ["content"],
  });
