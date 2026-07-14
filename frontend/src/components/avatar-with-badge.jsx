import groupImg from "@/assets/group-img.png";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { cn } from "@/lib/utils";

const AvatarWithBadge = ({
  name,
  src,
  isOnline,
  isGroup = false,
  size = "w-9 h-9",
  className,
}) => {
  const avatar = isGroup ? groupImg : src || "";

  return (
    <div className="relative shrink-0">
      <Avatar className={size}>
        <AvatarImage src={avatar} alt={name} />

        <AvatarFallback
          className={cn(
            "bg-primary/10 font-semibold text-primary",
            className
          )}
        >
          {name?.charAt(0)?.toUpperCase()}
        </AvatarFallback>
      </Avatar>

      {isOnline && !isGroup && (
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
      )}
    </div>
  );
};

export default AvatarWithBadge;