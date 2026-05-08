import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Send, Loader2, Leaf } from "lucide-react";
import { useFarmChatAIMutation } from "@/store/api/mlApi";
import { cn } from "@/lib/utils";

function renderContent(text) {
  return text.split("\n").map((line, i, arr) => {
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <span key={i}>
        {parts.map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )}
        {i < arr.length - 1 && <br />}
      </span>
    );
  });
}

export function FarmAIChat({ open, onOpenChange, farm }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [farmChatAI, { isLoading }] = useFarmChatAIMutation();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open && farm) {
      setMessages([
        {
          role: "assistant",
          content: `Hi! I'm your AI farming assistant. I have full context about your farm **${farm.name}** located in ${farm.location} (${farm.area} ${farm.area_unit || "acres"}${farm.soil_type ? `, ${farm.soil_type} soil` : ""}${farm.current_crop ? `, currently growing ${farm.current_crop}` : ""}). Ask me anything — crop management, soil health, irrigation, pest control, or general farming advice!`,
        },
      ]);
    } else {
      setMessages([]);
      setInput("");
    }
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");

    const updatedMessages = [...messages, { role: "user", content: userMessage }];
    setMessages(updatedMessages);

    try {
      const result = await farmChatAI({
        farm,
        message: userMessage,
        history: messages.map((m) => ({ role: m.role, content: m.content })),
      }).unwrap();

      setMessages((prev) => [...prev, { role: "assistant", content: result.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I couldn't get a response. Please try again." },
      ]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] h-[600px] max-h-[85vh] flex flex-col gap-0 p-0 overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-primary" />
            AI Chat — {farm?.name}
          </DialogTitle>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Leaf className="h-3 w-3" />
            {farm?.location} · {farm?.area} {farm?.area_unit || "acres"}
            {farm?.current_crop ? ` · ${farm?.current_crop}` : ""}
            {farm?.soil_type ? ` · ${farm?.soil_type} soil` : ""}
          </div>
        </DialogHeader>

        <ScrollArea className="flex-1 min-h-0 px-4 py-4">
          <div className="space-y-3">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted text-foreground rounded-bl-sm"
                  )}
                >
                  {renderContent(msg.content)}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-2xl rounded-bl-sm px-4 py-3">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <div className="px-4 py-3 border-t flex gap-2 shrink-0">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your farm..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
