import { X } from "lucide-react";
import { Button } from "../ui/button";

const ChatReplyBar = ({ replyTo, currentUserId, onCancel }) => {
  if (!replyTo) return null;

  const senderName =
    replyTo.sender?._id === currentUserId
      ? "You"
      : replyTo.sender?.name;

  return (
    <div className="absolute bottom-16 left-0 right-0 animate-in slide-in-from-bottom border-t bg-card px-6 pb-4">
      <div className="mt-2 flex flex-1 justify-between rounded-md border-l-4 border-l-primary bg-primary/10 p-3 text-sm shadow-sm">
        <div className="flex-1">
          <h5 className="font-medium">{senderName}</h5>

          {replyTo.image ? (
            <p className="text-muted-foreground">📷 Photo</p>
          ) : (
            <p className="max-w-4xl truncate text-ellipsis">
              {replyTo.content}
            </p>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={onCancel}
          className="size-6 shrink-0"
        >
          <X size={14} />
        </Button>
      </div>
    </div>
  );
};

export default ChatReplyBar;