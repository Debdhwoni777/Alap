import { useParams } from "react-router-dom";

const useChatId = () => {
  const { chatId } = useParams();

  return chatId || null;
};

export default useChatId;