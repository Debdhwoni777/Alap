import { z } from "zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { Paperclip, Send, X } from "lucide-react";
import { Form, FormField, FormItem } from "../ui/form";
import { Input } from "../ui/input";
import ChatReplyBar from "./chat-reply-bar";
import { useChat } from "@/hooks/use-chat";

const ChatFooter = ({
  chatId,
  currentUserId,
  replyTo,
  onCancelReply,
}) => {
  const messageSchema = z.object({
    message: z.string().optional(),
  });

  const { sendMessage, isSendingMsg } = useChat();

  const [image, setImage] = useState(null);
  const imageInputRef = useRef(null);

  const form = useForm({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      message: "",
    },
  });

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImage(null);

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  const onSubmit = (values) => {
    if (isSendingMsg) return;

    if (!values.message?.trim() && !image) {
      toast.error("Please enter a message or select an image");
      return;
    }

    sendMessage({
      chatId,
      content: values.message,
      image: image || undefined,
      replyTo,
    });

    onCancelReply();
    handleRemoveImage();
    form.reset();
  };

  return (
    <>
      <div className="sticky inset-x-0 bottom-0 z-[999] border-t border-border bg-card py-4">
        {image && !isSendingMsg && (
          <div className="mx-auto max-w-6xl px-8.5">
            <div className="relative w-fit">
              <img
                src={image}
                alt="Preview"
                className="h-16 min-w-16 bg-muted object-contain"
              />

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleRemoveImage}
                className="absolute right-1 top-px cursor-pointer rounded-full bg-black/50 text-white"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mx-auto flex max-w-6xl items-end gap-2 px-8.5"
          >
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={isSendingMsg}
                className="rounded-full"
                onClick={() => imageInputRef.current?.click()}
              >
                <Paperclip className="h-4 w-4" />
              </Button>

              <input
                type="file"
                hidden
                accept="image/*"
                disabled={isSendingMsg}
                ref={imageInputRef}
                onChange={handleImageChange}
              />
            </div>

            <FormField
              control={form.control}
              name="message"
              disabled={isSendingMsg}
              render={({ field }) => (
                <FormItem className="flex-1">
                  <Input
                    {...field}
                    autoComplete="off"
                    placeholder="Type a message..."
                    className="min-h-[40px] bg-background"
                  />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              size="icon"
              disabled={isSendingMsg}
              className="rounded-lg"
            >
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
        </Form>
      </div>

      {replyTo && !isSendingMsg && (
        <ChatReplyBar
          replyTo={replyTo}
          currentUserId={currentUserId}
          onCancel={onCancelReply}
        />
      )}
    </>
  );
};

export default ChatFooter;