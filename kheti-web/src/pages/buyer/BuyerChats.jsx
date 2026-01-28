import BuyerLayout from "@/components/Buyer/BuyerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Search, Phone, MoreVertical, Leaf, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import {
  useGetUserChatsQuery,
  useGetChatMessagesQuery,
  useSendMessageMutation,
  useMarkMessagesAsReadMutation,
} from "@/store/api/chatApi";
import { toast } from "sonner";
import { initializeSocket, getSocket, joinChat, leaveChat } from "@/config/socket";

export default function BuyerChats() {
  const { user, token } = useSelector((state) => state.auth);
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [realtimeMessages, setRealtimeMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Fetch user's chats
  const {
    data: chatsData,
    isLoading: chatsLoading,
    error: chatsError,
  } = useGetUserChatsQuery(user?.user_id, {
    skip: !user?.user_id,
  });

  // Fetch messages for selected chat
  const {
    data: messagesData,
    isLoading: messagesLoading,
    error: messagesError,
  } = useGetChatMessagesQuery(
    { chatId: selectedChat?.chat_id },
    {
      skip: !selectedChat?.chat_id,
    }
  );

  const [sendMessage, { isLoading: sendingMessage }] = useSendMessageMutation();
  const [markAsRead] = useMarkMessagesAsReadMutation();

  // Initialize Socket.IO
  useEffect(() => {
    if (token) {
      const socket = initializeSocket(token);

      // Listen for new messages
      socket.on("new:message", (message) => {
        setRealtimeMessages((prev) => [...prev, message]);
      });

      // Listen for typing indicators
      socket.on("user:typing", ({ userId, chatId }) => {
        if (chatId === selectedChat?.chat_id && userId !== user?.user_id) {
          setIsTyping(true);
        }
      });

      socket.on("user:stopped_typing", ({ userId, chatId }) => {
        if (chatId === selectedChat?.chat_id && userId !== user?.user_id) {
          setIsTyping(false);
        }
      });

      return () => {
        socket.off("new:message");
        socket.off("user:typing");
        socket.off("user:stopped_typing");
      };
    }
  }, [token, selectedChat, user]);

  // Join/leave chat rooms when chat changes
  useEffect(() => {
    if (selectedChat?.chat_id) {
      joinChat(selectedChat.chat_id);
      setRealtimeMessages([]); // Clear realtime messages when switching chats

      return () => {
        leaveChat(selectedChat.chat_id);
      };
    }
  }, [selectedChat]);

  // Auto-select first chat when chats are loaded
  useEffect(() => {
    if (chatsData?.data && chatsData.data.length > 0 && !selectedChat) {
      setSelectedChat(chatsData.data[0]);
    }
  }, [chatsData, selectedChat]);

  // Mark messages as read when chat is selected
  useEffect(() => {
    if (selectedChat && user) {
      markAsRead({ chatId: selectedChat.chat_id, userId: user.user_id });
    }
  }, [selectedChat, user, markAsRead]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesData, realtimeMessages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChat || !user) return;

    try {
      await sendMessage({
        chatId: selectedChat.chat_id,
        senderId: user.user_id,
        text: newMessage,
      }).unwrap();
      setNewMessage("");
    } catch (error) {
      toast.error("Failed to send message");
      console.error("Error sending message:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    // Send typing indicator
    const socket = getSocket();
    if (socket && selectedChat) {
      socket.emit("typing:start", { chatId: selectedChat.chat_id });
      
      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Stop typing after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit("typing:stop", { chatId: selectedChat.chat_id });
      }, 2000);
    }
  };

  // Format chat data for display
  const formatChatList = () => {
    if (!chatsData?.data) return [];

    return chatsData.data
      .map((chat) => {
        const farmerName = `${chat.farmer.first_name} ${chat.farmer.last_name}`;
        const lastMessage = chat.messages[0];
        const unreadCount = 0; // You can implement unread count logic later

        return {
          id: chat.chat_id,
          chat_id: chat.chat_id,
          farmer_id: chat.farmer_id,
          name: farmerName,
          farm: "Farm", // You may need to add farm info to the backend
          lastMessage: lastMessage?.text || "No messages yet",
          time: lastMessage ? formatTime(lastMessage.timestamp) : "",
          unread: unreadCount,
          online: false, // You can implement online status later
        };
      })
      .filter((chat) =>
        chat.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
  };

  // Format messages for display
  const formatMessages = () => {
    if (!messagesData?.data) return [];

    const dbMessages = messagesData.data.map((msg) => {
      const senderName = msg.sender.farmer
        ? `${msg.sender.farmer.first_name} ${msg.sender.farmer.last_name}`
        : msg.sender.buyer
        ? `${msg.sender.buyer.first_name} ${msg.sender.buyer.last_name}`
        : "Unknown";

      return {
        id: msg.message_id,
        sender: msg.sender_id === user?.user_id ? "buyer" : "farmer",
        text: msg.text,
        time: formatTime(msg.timestamp),
        status: msg.status,
      };
    });

    // Merge with realtime messages
    const rtMessages = realtimeMessages.map((msg) => ({
      id: msg.message_id,
      sender: msg.sender_id === user?.user_id ? "buyer" : "farmer",
      text: msg.text,
      time: formatTime(msg.timestamp || new Date()),
      status: msg.status,
    }));

    return [...dbMessages, ...rtMessages];
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now - date) / (1000 * 60));
      return diffInMinutes < 1 ? "Just now" : `${diffInMinutes} min ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
    } else if (diffInHours < 48) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString();
    }
  };

  const conversations = formatChatList();
  const messages = formatMessages();

  if (chatsLoading) {
    return (
      <BuyerLayout>
        <div className="flex items-center justify-center h-[calc(100vh-14rem)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </BuyerLayout>
    );
  }

  if (chatsError) {
    return (
      <BuyerLayout>
        <div className="flex items-center justify-center h-[calc(100vh-14rem)]">
          <p className="text-destructive">Error loading chats. Please try again.</p>
        </div>
      </BuyerLayout>
    );
  }

  if (!chatsData?.data || chatsData.data.length === 0) {
    return (
      <BuyerLayout>
        <div className="flex flex-col items-center justify-center h-[calc(100vh-14rem)]">
          <Leaf className="h-16 w-16 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-semibold mb-2">No Conversations Yet</h2>
          <p className="text-muted-foreground text-center">
            Start chatting with farmers by browsing products and contacting sellers.
          </p>
        </div>
      </BuyerLayout>
    );
  }

  return (
    <BuyerLayout>
      <div className="h-[calc(100vh-14rem)]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
          {/* Conversations List */}
          <Card className="md:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">My Conversations</CardTitle>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search farmers..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-16rem)]">
                {conversations.length === 0 ? (
                  <div className="text-center py-8 px-4">
                    <p className="text-muted-foreground text-sm">
                      No conversations found
                    </p>
                  </div>
                ) : (
                  conversations.map((conv) => (
                    <div
                      key={conv.id}
                      className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-muted transition-colors ${
                        selectedChat?.chat_id === conv.chat_id ? "bg-muted" : ""
                      }`}
                      onClick={() => setSelectedChat(conv)}
                    >
                      <div className="relative">
                        <Avatar>
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {conv.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        {conv.online && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-background" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium truncate">{conv.name}</p>
                          <span className="text-xs text-muted-foreground">
                            {conv.time}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Leaf className="h-3 w-3" />
                          {conv.farm}
                        </p>
                        <p className="text-sm text-muted-foreground truncate mt-1">
                          {conv.lastMessage}
                        </p>
                      </div>
                      {conv.unread > 0 && (
                        <Badge className="rounded-full">{conv.unread}</Badge>
                      )}
                    </div>
                  ))
                )}
              </ScrollArea>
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
                            {selectedChat.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        {selectedChat.online && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-full border-2 border-background" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{selectedChat.name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Leaf className="h-3 w-3" />
                          {selectedChat.farm}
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
                  <ScrollArea className="h-[calc(100vh-22rem)] p-4">
                    {messagesLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    ) : messagesError ? (
                      <div className="flex items-center justify-center h-full">
                        <p className="text-destructive text-sm">
                          Error loading messages
                        </p>
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="flex items-center justify-center h-full">
                        <p className="text-muted-foreground text-sm">
                          No messages yet. Start the conversation!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex ${
                              msg.sender === "buyer"
                                ? "justify-end"
                                : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                                msg.sender === "buyer"
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted"
                              }`}
                            >
                              <p className="text-sm">{msg.text}</p>
                              <p
                                className={`text-xs mt-1 ${
                                  msg.sender === "buyer"
                                    ? "text-primary-foreground/70"
                                    : "text-muted-foreground"
                                }`}
                              >
                                {msg.time}
                              </p>
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>

                {/* Message Input */}
                <div className="border-t p-4">
                  {isTyping && (
                    <div className="text-xs text-muted-foreground mb-2 px-1">
                      <span className="animate-pulse">Typing...</span>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={handleInputChange}
                      onKeyPress={handleKeyPress}
                      disabled={sendingMessage}
                    />
                    <Button onClick={handleSendMessage} disabled={sendingMessage}>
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
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Leaf className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Select a conversation to start chatting
                  </p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </BuyerLayout>
  );
}
