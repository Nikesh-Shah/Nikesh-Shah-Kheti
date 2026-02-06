import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Bell, Package, Tag, MessageCircle, CheckCircle, DollarSign, Trash2 } from "lucide-react";
import { getSocket } from "@/config/socket";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const NotificationPopover = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const socket = getSocket();
    // Only setup listeners if socket is initialized
    if (!socket) {
      console.log("Socket not initialized yet, notifications will not work until user logs in");
      return;
    }

    // Listen for new notifications and add to list
    socket.on("notification", (notification) => {
      toast.info(notification.title, {
        description: notification.message,
      });
      setNotifications((prev) => [notification, ...prev].slice(0, 20)); // Keep last 20
    });

    return () => {
      socket.off("notification");
    };
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) =>
      prev.map((notif) => ({ ...notif, is_read: true }))
    );
    toast.success("All notifications marked as read");
  };

  const handleNotificationClick = (notification) => {
    // Mark as read
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notification.id ? { ...n, is_read: true } : n
      )
    );

    // Navigate based on notification type
    const userRole = user?.role?.toLowerCase() || 'buyer';
    if (notification.type === "ORDER" && notification.data?.orderId) {
      navigate(`/${userRole}/orders`);
      setOpen(false);
    } else if (notification.type === "MESSAGE" && notification.data?.chatId) {
      navigate(`/${userRole}/chat`);
      setOpen(false);
    } else if (notification.type === "PAYMENT" && notification.data?.paymentId) {
      navigate(`/${userRole}/orders`);
      setOpen(false);
    }
  };

  const handleDeleteNotification = (e, notificationId) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    toast.success("Notification deleted");
  };

  const handleClearAllNotifications = () => {
    if (notifications.length === 0) return;
    setNotifications([]);
    toast.success("All notifications cleared");
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "order":
        return Package;
      case "message":
        return MessageCircle;
      case "payment":
        return DollarSign;
      case "promo":
        return Tag;
      default:
        return CheckCircle;
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="relative p-2  rounded-lg transition-colors hover:bg-primary hover:text-primary-foreground active:bg-secondary/80 focus:outline-none">
          <Bell className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 bg-popover border border-border shadow-lg rounded-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <h3 className="font-semibold text-foreground">Notifications</h3>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs text-primary hover:text-primary/80"
                onClick={handleMarkAllRead}
              >
                Mark all read
              </Button>
            )}
            {notifications.length > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs text-destructive hover:text-destructive/80"
                onClick={handleClearAllNotifications}
              >
                Clear all
              </Button>
            )}
          </div>
        </div>
        <Separator />

        <div className="max-h-[360px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No notifications yet</p>
            </div>
          ) : (
            notifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);
              
              return (
                <div
                  key={notification.id}
                  className={`flex items-start gap-3 px-4 py-3 hover:bg-secondary/50 transition-colors cursor-pointer group ${
                    !notification.is_read ? "bg-primary/5" : ""
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div
                    className={`flex-shrink-0 h-9 w-9 rounded-full flex items-center justify-center ${
                      !notification.is_read ? "bg-primary/10" : "bg-secondary"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        !notification.is_read ? "text-primary" : "text-muted-foreground"
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        !notification.is_read ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {notification.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatTime(notification.created_at || notification.createdAt || new Date())}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {!notification.is_read && (
                      <div className="flex-shrink-0 h-2 w-2 rounded-full bg-primary" />
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-opacity"
                      onClick={(e) => handleDeleteNotification(e, notification.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationPopover;
