import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectCurrentUser, selectIsAuthenticated, logout } from "@/store/slices/authSlice";
import UserMenuPopover from "./UserMenuPopover";
import CartPopover from "./CartPopover";
import NotificationPopover from "./NotificationPopover";
import { useGetUnreadMessageCountQuery } from "@/store/api/chatApi";
import { getSocket } from "@/config/socket";
import { toast } from "sonner";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Get unread message count
  const { data: unreadData, refetch: refetchUnread } = useGetUnreadMessageCountQuery(user?.id, {
    skip: !user?.id,
    pollingInterval: 30000, // Refetch every 30 seconds
  });

  const unreadMessageCount = unreadData?.data?.count || 0;

  // Listen for real-time messages via socket to update count
  useEffect(() => {
    if (!user?.id) return;
    
    const socket = getSocket();
    if (!socket) return;

    const handleNewMessage = () => {
      refetchUnread();
    };

    socket.on("message", handleNewMessage);
    socket.on("notification", handleNewMessage);

    return () => {
      socket.off("message", handleNewMessage);
      socket.off("notification", handleNewMessage);
    };
  }, [user?.id, refetchUnread]);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/marketplace", label: "Marketplace" },
    { href: "/about", label: "About" },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      toast.loading("Logging out...", { id: "logout" });
      
      // Small delay to show the loading state
      await new Promise(resolve => setTimeout(resolve, 500));
      
      dispatch(logout());
      toast.success("Logged out successfully!", { id: "logout" });
      navigate('/');
    } catch (error) {
      toast.error("Failed to logout. Please try again.", { id: "logout" });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-12 w-auto items-center justify-center rounded-xl transition-transform group-hover:scale-110">
            <img src="/khetipng4.png" alt="Kheti" className="h-8 w-auto object-contain" />
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`px-5 py-2.5 text-base font-medium transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-primary after:transition-all after:duration-500 ${
                isActive(link.href)
                  ? "text-foreground after:w-full"
                  : "text-muted-foreground hover:text-foreground after:w-0 hover:after:w-full"
              }`}
            >
              {link.label}
            </  {unreadMessageCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                    {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
                  </span>
                )}
              Link>
          ))}
        </nav>

        {/* Auth Buttons - Not Logged In */}
        {!isAuthenticated && (
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link to="/register">
              <Button variant="default">Get Started</Button>
            </Link>
          </div>
        )}

        {/* User Menu - Logged In */}
        {isAuthenticated && (
          <div className="hidden md:flex items-center gap-4">
            {/* Chat Icon - Only for BUYER */}
            {user?.role === 'BUYER' && (
              <Link 
                to="/buyer/chat" 
                className={`relative p-2 rounded-lg transition-colors hover:bg-secondary active:bg-secondary/80 ${
                  location.pathname === '/buyer/chat' ? 'bg-primary/10 text-primary' : ''
                }`}
              >
                <MessageCircle className="h-5 w-5" />
              </Link>
            )}
            {/* Notification Icon */}
            <NotificationPopover />
            {/* Cart Icon - Only for BUYER */}
            {user?.role === 'BUYER' && <CartPopover />}
            {/* User Menu */}
            <UserMenuPopover onLogout={handleLogout} isLoggingOut={isLoggingOut} />
          </div>
        )}

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-2">
          {isAuthenticated && (
            <>
              {user?.role === 'BUYER' && (
                <Link 
                  to="/buyer/chat" 
                  {unreadMessageCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                      {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
                    </span>
                  )}
                  className={`relative p-2 rounded-lg transition-colors hover:bg-secondary active:bg-secondary/80 ${
                    location.pathname === '/buyer/chat' ? 'bg-primary/10 text-primary' : ''
                  }`}
                >
                  <MessageCircle className="h-5 w-5" />
                </Link>
              )}
              <NotificationPopover />
              {user?.role === 'BUYER' && <CartPopover />}
              <UserMenuPopover onLogout={handleLogout} isLoggingOut={isLoggingOut} />
            </>
          )}
          <button
            className="p-2 rounded-lg hover:bg-secondary"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background animate-fade-in">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-3 text-sm font-medium transition-all relative ${
                  isActive(link.href)
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {!isAuthenticated && (
              <div className="flex flex-col gap-2 pt-4 border-t border-border">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full">
                    Log in
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="default" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
