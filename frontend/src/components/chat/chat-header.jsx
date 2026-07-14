import { getOtherUserAndGroup } from "@/lib/helper";
import { PROTECTED_ROUTES } from "@/routes/routes";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AvatarWithBadge from "../avatar-with-badge";

const ChatHeader = ({ chat, currentUserId }) => {
  const navigate = useNavigate();

  const { name, subheading, avatar, isOnline, isGroup } =
    getOtherUserAndGroup(chat, currentUserId);

  return (
    <div className="sticky top-0 z-50 flex items-center gap-5 border-b border-border bg-card px-2">
      <div className="flex h-14 items-center px-4">
        <ArrowLeft
          className="mr-2 inline-block h-5 w-5 cursor-pointer text-muted-foreground lg:hidden"
          onClick={() => navigate(PROTECTED_ROUTES.CHAT)}
        />

        <AvatarWithBadge
          name={name}
          src={avatar}
          isGroup={isGroup}
          isOnline={isOnline}
        />

        <div className="ml-2">
          <h5 className="font-semibold">{name}</h5>

          <p
            className={`text-sm ${
              isOnline ? "text-green-500" : "text-muted-foreground"
            }`}
          >
            {subheading}
          </p>
        </div>
      </div>

      <div>
        <div className="flex-1 h-full border-b-2 border-primary py-4 text-center font-medium text-primary">
          Chat
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;