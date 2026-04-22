import BuyerLayout from "@/components/Buyer/BuyerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Send, Search, MoreVertical, Leaf, Loader2, Trash2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import {
  useGetUserChatsQuery,
  useGetChatMessagesQuery,
  useSendMessageMutation,
  useMarkMessagesAsReadMutation,
  useDeleteChatMutation,
} from "@/store/api/chatApi";
import { toast } from "sonner";
import { initializeSocket, getSocket, joinChat, leaveChat } from "@/config/socket";

export default function BuyerChats() {
  const { user, token } = useSelector((state) => state.auth);
  const authUserId = user?.user_id || user?.id;
  const location = useLocation();
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const loadedChatIdRef = useRef(null);

  // Fetch user's chats
  const {
    data: chatsData,
    isLoading: chatsLoading,
    error: chatsError,
    refetch: refetchChats,
  } = useGetUserChatsQuery(authUserId, {
    skip: !authUserId,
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

  // Initialize Socket.IO
  useEffect(() => {
    if (token) {
      initializeSocket(token);
    }
  }, [token]);

  // Keep chat list in sync by joining all rooms from sidebar chats
  useEffect(() => {
    const socket = getSocket();
    const chatIds = chatsData?.data?.map((chat) => chat.chat_id) || [];

    if (!socket || chatIds.length === 0) return;

    chatIds.forEach((chatId) => joinChat(chatId));

    return () => {
      chatIds.forEach((chatId) => leaveChat(chatId));
    };
  }, [chatsData?.data]);

  // Refetch chats on any new room message so sidebar timestamps/snippets stay fresh
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !authUserId) return;

    const handleGlobalNewMessage = () => {
      refetchChats();
    };

    socket.on("new:message", handleGlobalNewMessage);

    return () => {
      socket.off("new:message", handleGlobalNewMessage);
    };
  }, [authUserId, refetchChats]);

  // Real-time message & typing listeners (re-register when selectedChat changes)
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !selectedChat) return;

    const handleNewMessage = (message) => {
      if (message.chat_id === selectedChat?.chat_id) {
        setChatMessages((prev) => {
          if (prev.some((m) => m.message_id === message.message_id)) return prev;
          return [...prev, message];
        });
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        if (message.sender_id !== authUserId) {
          markAsRead({ chatId: selectedChat.chat_id, userId: authUserId });
        }
      }
    };

    const handleTypingStart = ({ userId, chatId }) => {
      if (chatId === selectedChat?.chat_id && userId !== authUserId) setIsTyping(true);
    };
    const handleTypingStop = ({ userId, chatId }) => {
      if (chatId === selectedChat?.chat_id && userId !== authUserId) setIsTyping(false);
    };

    socket.on("new:message", handleNewMessage);
    socket.on("user:typing", handleTypingStart);
    socket.on("user:stopped_typing", handleTypingStop);

    return () => {
      socket.off("new:message", handleNewMessage);
      socket.off("user:typing", handleTypingStart);
      socket.off("user:stopped_typing", handleTypingStop);
    };
  }, [selectedChat, authUserId]);

  // Load initial messages from RTK Query when chat is first selected
  useEffect(() => {
    if (messagesData?.data && selectedChat?.chat_id) {
      if (loadedChatIdRef.current !== selectedChat.chat_id) {
        setChatMessages(messagesData.data);
        loadedChatIdRef.current = selectedChat.chat_id;
      }
    }
  }, [messagesData?.data, selectedChat?.chat_id]);

  // Join/leave chat rooms when chat changes
  useEffect(() => {
    if (selectedChat?.chat_id) {
      joinChat(selectedChat.chat_id);
      setChatMessages([]);
      loadedChatIdRef.current = null;

      return () => {
        leaveChat(selectedChat.chat_id);
      };
    }
  }, [selectedChat]);

  // Mark messages as read when chat is selected
  useEffect(() => {
    if (selectedChat && authUserId) {
      markAsRead({ chatId: selectedChat.chat_id, userId: authUserId });
    }
  }, [selectedChat, authUserId, markAsRead]);

  // Scroll to bottom when chatMessages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedChat || !authUserId) return;

    try {
      await sendMessage({
        chatId: selectedChat.chat_id,
        senderId: authUserId,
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
        
        // Format last message text - check for product reference
        let displayMessage = "No messages yet";
        if (lastMessage?.text) {
          const productRefMatch = lastMessage.text.match(/\[PRODUCT_REF\](.*?)\[\/PRODUCT_REF\]/s);
          if (productRefMatch) {
            try {
              const productData = JSON.parse(productRefMatch[1]);
              displayMessage = `📦 ${productData.name}`;
            } catch (e) {
              displayMessage = "📦 Sent a product";
            }
          } else {
            displayMessage = lastMessage.text;
          }
        }

        return {
          id: chat.chat_id,
          chat_id: chat.chat_id,
          farmer_id: chat.farmer_id,
          name: farmerName,
          farm: "Farm", // You may need to add farm info to the backend
          lastMessage: displayMessage,
          time: lastMessage ? formatTime(lastMessage.timestamp) : "",
          unread: unreadCount,
          online: false, // You can implement online status later
        };
      })
      .filter((chat) =>
        chat.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
  };

  // Format a message timestamp for display in bubble
  const formatMessageTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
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

  // Auto-select chat when formatChatList changes
  useEffect(() => {
    if (conversations.length > 0 && !selectedChat) {
      // Check if there's a chatId from navigation state (e.g., from product card)
      const targetChatId = location.state?.chatId;
      const productContext = location.state?.productContext;
      
      if (targetChatId) {
        const targetChat = conversations.find(chat => chat.chat_id === targetChatId);
        if (targetChat) {
          setSelectedChat(targetChat);
          
          // Send initial message with product context if provided
          if (productContext) {
            // Store product data as JSON in a special format that we can parse later
            const productMessage = `[PRODUCT_REF]${JSON.stringify(productContext)}[/PRODUCT_REF]\n\nHi! I'm interested in this product. Could you provide more details?`;
            
            // Send the product reference message
            setTimeout(() => {
              sendMessage({
                chatId: targetChat.chat_id,
                senderId: authUserId,
                text: productMessage,
              });
            }, 500);
            
            // Clear the product context from location state
            window.history.replaceState({}, document.title);
          }
          return;
        }
      }
      // Otherwise select first chat
      setSelectedChat(conversations[0]);
    }
  }, [conversations.length, location.state?.chatId, location.state?.productContext]);

  if (chatsLoading) {
    return (
      <BuyerLayout>
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center h-[calc(100vh-16rem)]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </BuyerLayout>
    );
  }

  if (chatsError) {
    return (
      <BuyerLayout>
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center h-[calc(100vh-16rem)]">
            <p className="text-destructive">Error loading chats. Please try again.</p>
          </div>
        </div>
      </BuyerLayout>
    );
  }

  if (!chatsData?.data || chatsData.data.length === 0) {
    return (
      <BuyerLayout>
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col items-center justify-center h-[calc(100vh-16rem)]">
            <Leaf className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-semibold mb-2">No Conversations Yet</h2>
            <p className="text-muted-foreground text-center">
              Start chatting with farmers by browsing products and contacting sellers.
            </p>
          </div>
        </div>
      </BuyerLayout>
    );
  }

  return (
    <BuyerLayout hideFooter>
      <div className="container mx-auto px-4 py-6 h-[calc(100vh-8rem)]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
          {/* Conversations List */}
          <Card className="md:col-span-1 flex flex-col h-full">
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
            <CardContent className="p-0 flex-1 overflow-hidden">
              <ScrollArea className="h-full">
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
          <Card className="md:col-span-2 flex flex-col h-full overflow-hidden">
            {selectedChat ? (
              <>
                {/* Chat Header */}
                <CardHeader className="border-b pb-4 flex-shrink-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar>
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {selectedChat.name
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("") || "F"}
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
                <CardContent className="flex-1 p-0 overflow-hidden">
                  <ScrollArea className="h-full p-4">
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
                    ) : chatMessages.length === 0 ? (
                      <div className="flex items-center justify-center h-full">
                        <p className="text-muted-foreground text-sm">
                          No messages yet. Start the conversation!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {chatMessages.map((msg) => {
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
                                msg.sender_id === authUserId
                                  ? "justify-end"
                                  : "justify-start"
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
                  </ScrollArea>
                </CardContent>

                {/* Message Input */}
                <div className="border-t p-4 flex-shrink-0 bg-background">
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
                      className="flex-1"
                    />
                    <Button 
                      onClick={handleSendMessage} 
                      disabled={sendingMessage || !newMessage.trim()}
                      size="icon"
                    >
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
    </BuyerLayout>
  );
}
