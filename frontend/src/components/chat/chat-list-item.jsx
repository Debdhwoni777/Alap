import { useLocation } from "react-router-dom";
import { getOtherUserAndGroup, formatChatTime } from "@/lib/helper";
import { cn } from "@/lib/utils";
import AvatarWithBadge from "../avatar-with-badge";

const ChatListItem = ({ chat, currentUserId, onClick }) => {
  const { pathname } = useLocation();
  const { lastMessage, createdAt } = chat;

  const { name, avatar, isOnline, isGroup } = getOtherUserAndGroup(
    chat,
    currentUserId
  );

  const getLastMessageText = () => {
    if (!lastMessage) {
      return isGroup
        ? chat.createdBy === currentUserId
          ? "Group created"
          : "You were added"
        : "Send a message";
    }

    if (lastMessage.image) {
      return isGroup && lastMessage.sender
        ? `${lastMessage.sender._id === currentUserId ? "You" : lastMessage.sender.name}: 🔒 Photo`
        : "🔒 Encrypted photo";
    }

    if (isGroup && lastMessage.sender) {
      return `${
        lastMessage.sender._id === currentUserId
          ? "You"
          : lastMessage.sender.name
      }: 🔒 Encrypted message`;
    }

    return "🔒 Encrypted message";
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-sm p-2 text-left transition-colors hover:bg-sidebar-accent",
        pathname.includes(chat._id) && "!bg-sidebar-accent"
      )}
    >
      <AvatarWithBadge
        name={name}
        src={avatar}
        isGroup={isGroup}
        isOnline={isOnline}
      />

      <div className="min-w-0 flex-1">
        <div className="mb-0.5 flex items-center justify-between">
          <h5 className="truncate text-sm font-semibold">{name}</h5>

          <span className="ml-2 shrink-0 text-xs text-muted-foreground">
            {formatChatTime(lastMessage?.updatedAt || createdAt)}
          </span>
        </div>

        <p className="-mt-px truncate text-xs text-muted-foreground">
          {getLastMessageText()}
        </p>
      </div>
    </button>
  );
};

export default ChatListItem;