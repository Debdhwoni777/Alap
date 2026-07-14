import { Search } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import { NewChatPopover } from "./newchat-popover";

const ChatListHeader = ({ onSearch }) => {
  return (
    <div className="border-b border-border px-3 py-3">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Chat</h1>

        <NewChatPopover />
      </div>

      <InputGroup className="bg-background text-sm">
        <InputGroupInput
          placeholder="Search..."
          onChange={(e) => onSearch(e.target.value)}
        />

        <InputGroupAddon>
          <Search className="h-4 w-4 text-muted-foreground" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
};

export default ChatListHeader;