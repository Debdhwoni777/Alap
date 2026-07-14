import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useChat } from "@/hooks/use-chat";
import { useAuth } from "@/hooks/use-auth";
import { useSocket } from "@/hooks/use-socket";

import ChatListHeader from "./chat-list-header";
import ChatListItem from "./chat-list-item";
import { Spinner } from "../ui/spinner";

const ChatList = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();

  const {
    fetchChats,
    chats,
    isChatsLoading,
    addNewChat,
    updateChatLastMessage,
  } = useChat();

  const { user } = useAuth();
  const currentUserId = user?._id || null;

  const [searchQuery, setSearchQuery] = useState("");

  const filteredChats =
    chats.filter(
      (chat) =>
        chat.groupName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.participants?.some(
          (p) =>
            p._id !== currentUserId &&
            p.name?.toLowerCase().includes(searchQuery.toLowerCase())
        )
    ) || [];

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  useEffect(() => {
    if (!socket) return;

    const handleNewChat = (newChat) => {
      console.log("Received new chat:", newChat);
      addNewChat(newChat);
    };

    socket.on("chat:new", handleNewChat);

    return () => {
      socket.off("chat:new", handleNewChat);
    };
  }, [socket, addNewChat]);

  useEffect(() => {
    if (!socket) return;

    const handleChatUpdate = (data) => {
      console.log("Received chat update:", data.lastMessage);
      updateChatLastMessage(data.chatId, data.lastMessage);
    };

    socket.on("chat:update", handleChatUpdate);

    return () => {
      socket.off("chat:update", handleChatUpdate);
    };
  }, [socket, updateChatLastMessage]);

  const onRoute = (id) => {
    navigate(`/chat/${id}`);
  };

  return (
    <div className="fixed inset-y-0 left-10 z-[98] w-full max-w-[calc(100%-40px)] border-r border-border bg-sidebar pb-20 lg:block lg:max-w-[379px] lg:pb-0">
      <div className="flex-col">
        <ChatListHeader onSearch={setSearchQuery} />

        <div className="h-[calc(100vh-100px)] flex-1 overflow-y-auto">
          <div className="space-y-1 px-2 pb-10 pt-1">
            {isChatsLoading ? (
              <div className="flex items-center justify-center">
                <Spinner className="h-7 w-7" />
              </div>
            ) : filteredChats.length === 0 ? (
              <div className="flex items-center justify-center">
                {searchQuery ? "No chat found" : "No chats created"}
              </div>
            ) : (
              filteredChats.map((chat) => (
                <ChatListItem
                  key={chat._id}
                  chat={chat}
                  currentUserId={currentUserId}
                  onClick={() => onRoute(chat._id)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatList;