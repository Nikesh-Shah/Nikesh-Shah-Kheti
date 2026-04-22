import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Send, Search, MoreVertical, Loader2, Trash2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { 
  useGetUserChatsQuery, 
  useGetChatMessagesQuery,
  useSendMessageMutation,
  useMarkMessagesAsReadMutation,
  useDeleteChatMutation
} from "@/store/api/chatApi";
import { initializeSocket, getSocket, joinChat, leaveChat, sendTyping, stopTyping } from "@/config/socket";
import { toast } from "sonner";

export default function FarmerChat() {
  const user = useSelector(selectCurrentUser);
  const authState = useSelector((state) => state.auth);
  const token = authState.token;
  const authUserId = user?.user_id || user?.id;
  
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState(null);
  
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const loadedChatIdRef = useRef(null);
  
  // RTK Query hooks
  const { data: chatsData, isLoading: chatsLoading, refetch: refetchChats } = useGetUserChatsQuery(authUserId, {
    skip: !authUserId,
  });
  const { data: messagesData, isLoading: messagesLoading } = useGetChatMessagesQuery(
    { chatId: selectedChat?.chat_id },
    { skip: !selectedChat?.chat_id }
  );
  const [sendMessage, { isLoading: sendingMessage }] = useSendMessageMutation();
  const [markAsRead] = useMarkMessagesAsReadMutation();
  const [deleteChat] = useDeleteChatMutation();
  
  // Handle delete chat
  const handleDeleteClick = (chatId) => {
    setChatToDelete(chatId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!chatToDelete) return;
    
    try {
      await deleteChat({ chatId: chatToDelete, userId: authUserId }).unwrap();
      toast.success("Conversation deleted successfully");
      setSelectedChat(null);
      setDeleteDialogOpen(false);
      setChatToDelete(null);
    } catch (error) {
      toast.error("Failed to delete conversation");
      console.error("Error deleting chat:", error);
      setDeleteDialogOpen(false);
      setChatToDelete(null);
    }
  };
  
  // Initialize socket
  useEffect(() => {
    if (token) {
      initializeSocket(token);
    }
  }, [token]);
  
  // Global socket listener for sidebar updates (always active)
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !authUserId) return;

    const handleGlobalNewMessage = (message) => {
      // Refetch chats list to update sidebar
      refetchChats();
    };

    socket.on("new:message", handleGlobalNewMessage);

    return () => {
      socket.off("new:message", handleGlobalNewMessage);
    };
  }, [authUserId, refetchChats]);

  // Join all chat rooms so incoming messages are received in real time for sidebar updates
  useEffect(() => {
    const socket = getSocket();
    const chatIds = chatsData?.data?.map((chat) => chat.chat_id) || [];

    if (!socket || chatIds.length === 0) return;

    chatIds.forEach((chatId) => joinChat(chatId));

    return () => {
      chatIds.forEach((chatId) => leaveChat(chatId));
    };
  }, [chatsData?.data]);
  
  // Load initial messages when chat is selected
  useEffect(() => {
    if (messagesData?.data && selectedChat?.chat_id) {
      // Only set messages if this is a new chat (not already loaded)
      if (loadedChatIdRef.current !== selectedChat.chat_id) {
        setMessages(messagesData.data);
        loadedChatIdRef.current = selectedChat.chat_id;
      }
    }
  }, [messagesData?.data, selectedChat?.chat_id]);
  
  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  // Socket.IO real-time message handling
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !selectedChat) return;

    // Join chat room
    joinChat(selectedChat.chat_id);

    // Listen for new messages in selected chat
    const handleNewMessage = (message) => {
      if (message.chat_id === selectedChat.chat_id) {
        setMessages((prev) => {
          if (prev.some((msg) => msg.message_id === message.message_id)) return prev;
          return [...prev, message];
        });
        scrollToBottom();
        
        // Mark as read if not sent by current user
        if (message.sender_id !== authUserId) {
          markAsRead({ chatId: selectedChat.chat_id, userId: authUserId });
        }
      }
    };

    // Listen for typing events
    const handleTypingStart = ({ userId, chatId }) => {
      if (chatId === selectedChat.chat_id && userId !== authUserId) {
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
    socket.on("user:typing", handleTypingStart);
    socket.on("user:stopped_typing", handleTypingStop);

    return () => {
      leaveChat(selectedChat.chat_id);
      socket.off("new:message", handleNewMessage);
      socket.off("user:typing", handleTypingStart);
      socket.off("user:stopped_typing", handleTypingStop);
    };
  }, [selectedChat, authUserId, markAsRead]);
  
  // Handle chat selection
  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
    loadedChatIdRef.current = null; // Reset to allow loading new chat messages
    if (chat.unread_count > 0) {
      markAsRead({ chatId: chat.chat_id, userId: authUserId });
    }
  };
  
  // Handle typing indicator
  const handleTyping = () => {
    const socket = getSocket();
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
        chatId: selectedChat.chat_id,
        senderId: authUserId,
        text: newMessage.trim(),
      };

      await sendMessage(messageData).unwrap();
      setNewMessage("");
      stopTyping(selectedChat.chat_id);
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    } catch (error) {
      toast.error(error?.data?.message || "Failed to send message");
    }
  };
  
  // Filter chats based on search
  const filteredChats = chatsData?.data?.filter((chat) => {
    const otherUser = chat.buyer?.buyer || {};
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
    return chat?.buyer?.buyer || {};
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
                            {formatTime(chat.last_message_at || chat.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {(() => {
                            const lastMessage = chat.messages?.[0]?.text;
                            if (!lastMessage) return "No messages yet";
                            
                            // Check for product reference
                            const productRefMatch = lastMessage.match(/\[PRODUCT_REF\](.*?)\[\/PRODUCT_REF\]/s);
                            if (productRefMatch) {
                              try {
                                const productData = JSON.parse(productRefMatch[1]);
                                return `📦 ${productData.name}`;
                              } catch (e) {
                                return "📦 Sent a product";
                              }
                            }
                            return lastMessage;
                          })()}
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
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive cursor-pointer"
                          onClick={() => handleDeleteClick(selectedChat.chat_id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Chat
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
                        {messages.map((msg) => {
                          // Check if message contains product reference
                          const productRefMatch = msg.text.match(/\[PRODUCT_REF\](.*?)\[\/PRODUCT_REF\]/s);
                          let productData = null;
                          let messageText = msg.text;
                          
                          if (productRefMatch) {
                            try {
                              productData = JSON.parse(productRefMatch[1]);
                              // Remove the product ref tag from message text
                              messageText = msg.text.replace(/\[PRODUCT_REF\].*?\[\/PRODUCT_REF\]\n*/s, '').trim();
                            } catch (e) {
                              console.error('Failed to parse product data:', e);
                            }
                          }
                          
                          return (
                            <div
                              key={msg.message_id}
                              className={`flex ${
                                msg.sender_id === authUserId ? "justify-end" : "justify-start"
                              }`}
                            >
                              <div
                                className={`max-w-[70%] rounded-lg overflow-hidden ${
                                  msg.sender_id === authUserId
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted"
                                }`}
                              >
                                {productData && (
                                  <div className="bg-background/10 p-3 border-b border-background/20">
                                    <div className="flex gap-3 items-start">
                                      <div className="w-16 h-16 rounded-md overflow-hidden bg-secondary/50 flex-shrink-0">
                                        {productData.image_url ? (
                                          <img 
                                            src={productData.image_url} 
                                            alt={productData.name}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-full h-full flex items-center justify-center text-2xl">
                                            {productData.image || '📦'}
                                          </div>
                                        )}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-sm line-clamp-2">
                                          {productData.name}
                                        </p>
                                        <p className="text-sm mt-1 font-bold">
                                          ₹{productData.price}/{productData.unit}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                )}
                                <div className="px-4 py-2">
                                  {messageText && (
                                    <p className="text-sm whitespace-pre-wrap">{messageText}</p>
                                  )}
                                  <p
                                    className={`text-xs mt-1 ${
                                      msg.sender_id === authUserId
                                        ? "text-primary-foreground/70"
                                        : "text-muted-foreground"
                                    }`}
                                  >
                                    {formatMessageTime(msg.timestamp)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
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

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        title="Delete Conversation"
        description="Are you sure you want to delete this conversation? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </FarmerDashboardLayout>
  );
}
