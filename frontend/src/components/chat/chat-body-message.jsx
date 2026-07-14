import { memo } from "react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import AvatarWithBadge from "../avatar-with-badge";
import { formatChatTime } from "@/lib/helper";
import { Button } from "../ui/button";
import { ReplyIcon } from "lucide-react";

const ChatMessageBody = memo(({ message, onReply }) => {
  const { user } = useAuth();

  const userId = user?._id || null;
  const isCurrentUser = message.sender?._id === userId;
  const senderName = isCurrentUser ? "You" : message.sender?.name;

  const replySenderName =
    message.replyTo?.sender?._id === userId
      ? "You"
      : message.replyTo?.sender?.name;

  const containerClass = cn(
    "group flex gap-2 py-3 px-4",
    isCurrentUser && "flex-row-reverse text-left"
  );

  const contentWrapperClass = cn(
    "relative flex max-w-[70%] flex-col",
    isCurrentUser && "items-end"
  );

  const messageClass = cn(
    "min-w-[200px] break-words px-3 py-2 text-sm shadow-sm",
    isCurrentUser
      ? "rounded-l-xl rounded-tr-xl bg-accent dark:bg-primary/40"
      : "rounded-r-xl rounded-bl-xl bg-[#F5F5F5] dark:bg-accent"
  );

  const replyBoxClass = cn(
    "mb-2 rounded-md border-l-4 p-2 text-left text-xs shadow-md",
    isCurrentUser
      ? "border-l-primary bg-primary/20"
      : "border-l-[#CC4A31] bg-gray-200 dark:bg-secondary"
  );

  return (
    <div className={containerClass}>
      {!isCurrentUser && (
        <div className="flex flex-shrink-0 items-start">
          <AvatarWithBadge
            name={message.sender?.name || "No name"}
            src={message.sender?.avatar || ""}
          />
        </div>
      )}

      <div className={contentWrapperClass}>
        <div
          className={cn(
            "flex items-center gap-1",
            isCurrentUser && "flex-row-reverse"
          )}
        >
          <div className={messageClass}>
            {/* Header */}
            <div className="mb-0.5 flex items-center gap-2 pb-1">
              <span className="text-xs font-semibold">{senderName}</span>

              <span className="text-[11px] text-gray-700 dark:text-gray-300">
                {formatChatTime(message.createdAt)}
              </span>
            </div>

            {/* Reply Box */}
            {message.replyTo && (
              <div className={replyBoxClass}>
                <h5 className="font-medium">{replySenderName}</h5>

                <p className="max-w-[250px] truncate font-normal text-muted-foreground">
                  {message.replyTo.content ||
                    (message.replyTo.image ? "📷 Photo" : "")}
                </p>
              </div>
            )}

            {message.image && (
              <img
                src={message.image}
                alt="Message"
                className="max-w-xs rounded-lg"
              />
            )}

            {message.content && <p>{message.content}</p>}
          </div>

          {/* Reply Button */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => onReply(message)}
            className="flex size-8 rounded-full opacity-0 transition-opacity group-hover:opacity-100"
          >
            <ReplyIcon
              size={16}
              className={cn(
                "!stroke-[1.9] text-gray-500 dark:text-white",
                isCurrentUser && "scale-x-[-1]"
              )}
            />
          </Button>
        </div>

        {message.status && (
          <span className="mt-0.5 block text-[10px] text-gray-400">
            {message.status}
          </span>
        )}
      </div>
    </div>
  );
});

ChatMessageBody.displayName = "ChatMessageBody";

export default ChatMessageBody;