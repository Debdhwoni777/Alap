import { useEffect, useRef } from "react";
import { useChat } from "@/hooks/use-chat";
import { useSocket } from "@/hooks/use-socket";
import ChatBodyMessage from "./chat-body-message";

const ChatBody = ({ chatId, messages, onReply }) => {
  const { socket } = useSocket();
  const { addNewMessage } = useChat();

  const bottomRef = useRef(null);

  useEffect(() => {
    if (!chatId || !socket) return;

    const handleNewMessage = (msg) => {
      addNewMessage(chatId, msg);
    };

    socket.on("message:new", handleNewMessage);

    return () => {
      socket.off("message:new", handleNewMessage);
    };
  }, [socket, chatId, addNewMessage]);

  useEffect(() => {
    if (!messages.length) return;

    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col px-3 py-2">
      {messages.map((message) => (
        <ChatBodyMessage
          key={message._id}
          message={message}
          onReply={onReply}
        />
      ))}

      <div ref={bottomRef} />
    </div>
  );
};

export default ChatBody;