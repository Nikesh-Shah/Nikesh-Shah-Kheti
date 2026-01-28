import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Send, Search, Phone, MoreVertical, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { 
  useGetUserChatsQuery, 
  useGetChatMessagesQuery,
  useSendMessageMutation,
  useMarkMessagesAsReadMutation 
} from "@/store/api/chatApi";
import { getSocket, joinChat, leaveChat, sendTyping, stopTyping } from "@/config/socket";
import { toast } from "sonner";

export default function FarmerChat() {
  const user = useSelector(selectCurrentUser);
  const socket = getSocket();
  
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  
  // RTK Query hooks
  const { data: chatsData, isLoading: chatsLoading } = useGetUserChatsQuery(user?.user_id);
  const { data: messagesData, isLoading: messagesLoading } = useGetChatMessagesQuery(
    selectedChat?.chat_id,
    { skip: !selectedChat?.chat_id }
  );
  const [sendMessage, { isLoading: sendingMessage }] = useSendMessageMutation();
  const [markAsRead] = useMarkMessagesAsReadMutation();
  
  // Load messages when messagesData changes
  useEffect(() => {
    if (messagesData?.messages) {
      setMessages(messagesData.messages);
    }
  }, [messagesData]);
  
  // Socket.IO real-time message handling
  useEffect(() => {
    if (!socket || !selectedChat) return;

    // Join chat room
    joinChat(selectedChat.chat_id);

    // Listen for new messages
    const handleNewMessage = (message) => {
      if (message.chat_id === selectedChat.chat_id) {
        setMessages((prev) => [...prev, message]);
        scrollToBottom();
        
        // Mark as read if not sent by current user
        if (message.sender_id !== user?.user_id) {
          markAsRead(selectedChat.chat_id);
        }
      }
    };

    // Listen for typing events
    const handleTypingStart = ({ userId, chatId }) => {
      if (chatId === selectedChat.chat_id && userId !== user?.user_id) {
        setTypingUsers((prev) => ({ ...prev, [userId]: true }));
      }
    };

    const handleTypingStop = ({ userId, chatId }) => {
      if (chatId === selectedChat.chat_id) {
        setTypingUsers((prev) => {
          const newState = { ...prev };
          delete newState[userId];
          return newState;
        });
      }
    };

    socket.on("new:message", handleNewMessage);
    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);

    return () => {
      leaveChat(selectedChat.chat_id);
      socket.off("new:message", handleNewMessage);
      socket.off("typing:start", handleTypingStart);
      socket.off("typing:stop", handleTypingStop);
    };
  }, [socket, selectedChat, user?.user_id, markAsRead]);
  
  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  // Handle chat selection
  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    if (chat.unread_count > 0) {
      markAsRead(chat.chat_id);
    }
  };
  
  // Handle typing indicator
  const handleTyping = () => {
    if (!selectedChat || !socket) return;

    sendTyping(selectedChat.chat_id);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping(selectedChat.chat_id);
    }, 2000);
  };
  
  // Handle send message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChat || sendingMessage) return;

    try {
      const messageData = {
        chat_id: selectedChat.chat_id,
        content: newMessage.trim(),
      };

      await sendMessage(messageData).unwrap();
      setNewMessage("");
      stopTyping(selectedChat.chat_id);
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    } catch (error) {
      toast.error(error?.data?.error || "Failed to send message");
    }
  };
  
  // Filter chats based on search
  const filteredChats = chatsData?.chats?.filter((chat) => {
    const otherUser = chat.buyer || {};
    const name = `${otherUser.first_name || ""} ${otherUser.last_name || ""}`.toLowerCase();
    return name.includes(searchQuery.toLowerCase());
  }) || [];
  
  // Format time
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString();
  };
  
  const formatMessageTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };
  
  // Get other user info
  const getOtherUser = (chat) => {
    return chat?.buyer || {};
  };
  
  const getOtherUserName = (chat) => {
    const otherUser = getOtherUser(chat);
    return `${otherUser.first_name || ""} ${otherUser.last_name || "User"}`.trim();
  };
  
  const getInitials = (chat) => {
    const otherUser = getOtherUser(chat);
    const firstName = otherUser.first_name || "";
    const lastName = otherUser.last_name || "";
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "U";
  };

  return (
    <FarmerDashboardLayout>
      <div className="h-[calc(100vh-8rem)]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
          {/* Conversations List */}
          <Card className="md:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Messages</CardTitle>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search conversations..." 
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-[calc(100vh-16rem)] overflow-y-auto">
                {chatsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : filteredChats.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p className="text-sm">No conversations yet</p>
                  </div>
                ) : (
                  filteredChats.map((chat) => (
                    <div
                      key={chat.chat_id}
                      className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-muted transition-colors ${
                        selectedChat?.chat_id === chat.chat_id ? "bg-muted" : ""
                      }`}
                      onClick={() => handleChatSelect(chat)}
                    >
                      <div className="relative">
                        <Avatar>
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {getInitials(chat)}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium truncate">{getOtherUserName(chat)}</p>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(chat.updated_at)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {chat.last_message || "No messages yet"}
                        </p>
                      </div>
                      {chat.unread_count > 0 && (
                        <Badge className="rounded-full">{chat.unread_count}</Badge>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Chat Window */}
          <Card className="md:col-span-2 flex flex-col">
            {selectedChat ? (
              <>
                {/* Chat Header */}
                <CardHeader className="border-b pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar>
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {getInitials(selectedChat)}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div>
                        <p className="font-medium">{getOtherUserName(selectedChat)}</p>
                        <p className="text-xs text-muted-foreground">
                          {Object.keys(typingUsers).length > 0 ? "Typing..." : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon">
                        <Phone className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {/* Messages */}
                <CardContent className="flex-1 p-0">
                  <div className="h-[calc(100vh-22rem)] overflow-y-auto p-4">
                    {messagesLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {messages.map((msg) => (
                          <div
                            key={msg.message_id}
                            className={`flex ${
                              msg.sender_id === user?.user_id ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                                msg.sender_id === user?.user_id
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted"
                              }`}
                            >
                              <p className="text-sm">{msg.content}</p>
                              <p
                                className={`text-xs mt-1 ${
                                  msg.sender_id === user?.user_id
                                    ? "text-primary-foreground/70"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {formatMessageTime(msg.created_at)}
                              </p>
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </div>
                </CardContent>

                {/* Message Input */}
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => {
                        setNewMessage(e.target.value);
                        handleTyping();
                      }}
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      disabled={sendingMessage}
                    />
                    <Button onClick={handleSendMessage} disabled={sendingMessage || !newMessage.trim()}>
                      {sendingMessage ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Select a conversation to start messaging</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </FarmerDashboardLayout>
  );
}
