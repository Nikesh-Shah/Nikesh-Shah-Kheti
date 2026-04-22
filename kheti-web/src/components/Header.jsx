import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, MessageCircle, Search } from "lucide-react";
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectCurrentUser, selectIsAuthenticated, logout } from "@/store/slices/authSlice";
import { useLogoutMutation } from "@/store/api/authApi";
import UserMenuPopover from "./UserMenuPopover";
import CartPopover from "./CartPopover";
import NotificationPopover from "./NotificationPopover";
import { useGetUnreadMessageCountQuery } from "@/store/api/chatApi";
import { getSocket } from "@/config/socket";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

const Header = ({ transparent = false }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [logoutMutation] = useLogoutMutation();

  const { data: unreadData, refetch: refetchUnread } = useGetUnreadMessageCountQuery(user?.id, {
    skip: !user?.id,
    pollingInterval: 30000, 
  });

  const unreadMessageCount = unreadData?.data?.count || 0;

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

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get("q") || "";
    setSearchQuery(query);
  }, [location.search]);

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
      
      await logoutMutation().unwrap();
      
      dispatch(logout());
      toast.success("Logged out successfully!", { id: "logout" });
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      dispatch(logout());
      toast.success("Logged out successfully!", { id: "logout" });
      navigate('/');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery) {
      navigate(`/marketplace?q=${encodeURIComponent(trimmedQuery)}`);
    } else {
      navigate("/marketplace");
    }
    setMobileMenuOpen(false);
  };

  const isTransparent = transparent;
  const headerClasses = isTransparent
    ? "absolute top-0 left-0 right-0 z-50 w-full bg-transparent text-primary-foreground"
    : "sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80";

  return (
    <header className={headerClasses}>
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-12 w-auto items-center justify-center rounded-xl transition-transform group-hover:scale-110">
            <img
              src={isTransparent ? "/khetiwhite.png" : "/khetipng4.png"}
              alt="Kheti"
              className="h-8 w-auto object-contain"
            />
          </div>
        </Link>
                <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center gap-2 w-[320px]">
          <div className="relative w-full">
            <Search className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
              isTransparent ? "text-primary-foreground/80" : "text-muted-foreground"
            }`} />
            <Input
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className={`pl-9 ${
                isTransparent
                  ? "bg-white/10 text-white placeholder:text-white/70 border-white/30 focus-visible:ring-white/40"
                  : ""
              }`}
            />
          </div>
          <Button
            type="submit"
            variant={isTransparent ? "ghost" : "secondary"}
            aria-label="Search"
            title="Search"
            className={`px-3 ${
              isTransparent ? "bg-white/15 text-white hover:bg-white/25 border border-white/30" : ""
            }`}
          >
            <Search className="h-4 w-4" />
          </Button>
        </form>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`px-5 py-2.5 text-base font-medium transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:transition-all after:duration-500 ${
                isTransparent ? "after:bg-primary-foreground" : "after:bg-primary"
              } ${
                isActive(link.href)
                  ? isTransparent
                    ? "text-primary-foreground after:w-full"
                    : "text-foreground after:w-full"
                  : isTransparent
                    ? "text-primary-foreground/80 hover:text-primary-foreground after:w-0 hover:after:w-full"
                    : "text-muted-foreground hover:text-foreground after:w-0 hover:after:w-full"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>



        {!isAuthenticated && (
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login">
              <Button
                variant="ghost"
                className={`cursor-pointer ${
                  isTransparent ? "text-white hover:bg-white/10" : ""
                }`}
              >
                Log in
              </Button>
            </Link>
            <Link to="/register">
              <Button
                variant="default"
                className={`cursor-pointer ${
                  isTransparent ? "bg-white text-primary hover:bg-white/90" : ""
                }`}
              >
                Get Started
              </Button>
            </Link>
          </div>
        )}

        {isAuthenticated && (
          <div className="hidden md:flex items-center gap-4">
            {user?.role === 'BUYER' && (
              <Link 
                to="/buyer/chat" 
                className={`relative p-2 rounded-lg transition-colors hover:bg-secondary active:bg-secondary/80 cursor-pointer ${
                  location.pathname === '/buyer/chat' ? 'bg-primary/10 text-primary' : ''
                }`}
              >
                <MessageCircle className="h-5 w-5" />
              </Link>
            )}
            <div className="cursor-pointer [&_button]:cursor-pointer [&_*]:cursor-pointer"><NotificationPopover /></div>
            {user?.role === 'BUYER' && <div className="cursor-pointer [&_button]:cursor-pointer [&_*]:cursor-pointer"><CartPopover /></div>}
            <div className="cursor-pointer [&_button]:cursor-pointer [&_*]:cursor-pointer"><UserMenuPopover onLogout={handleLogout} isLoggingOut={isLoggingOut} /></div>
          </div>
        )}

        <div className="flex md:hidden items-center gap-2">
          {isAuthenticated && (
            <>
              {user?.role === 'BUYER' && (
                <Link 
                  to="/buyer/chat" 
                  className={`relative p-2 rounded-lg transition-colors hover:bg-secondary active:bg-secondary/80 cursor-pointer ${
                    location.pathname === '/buyer/chat' ? 'bg-primary/10 text-primary' : ''
                  }`}
                >
                  <MessageCircle className="h-5 w-5" />
                  {unreadMessageCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                      {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
                    </span>
                  )}
                </Link>
              )}
              <div className="cursor-pointer [&_button]:cursor-pointer [&_*]:cursor-pointer"><NotificationPopover /></div>
              {user?.role === 'BUYER' && <div className="cursor-pointer [&_button]:cursor-pointer [&_*]:cursor-pointer"><CartPopover /></div>}
              <div className="cursor-pointer [&_button]:cursor-pointer [&_*]:cursor-pointer"><UserMenuPopover onLogout={handleLogout} isLoggingOut={isLoggingOut} /></div>
            </>
          )}
          <button
            className={`p-2 rounded-lg cursor-pointer ${
              isTransparent ? "text-white hover:bg-white/10" : "hover:bg-secondary"
            }`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background animate-fade-in">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-2">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 pb-3 border-b border-border">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="pl-9"
                />
              </div>
              <Button type="submit" variant="secondary">
                Go
              </Button>
            </form>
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
                  <Button variant="ghost" className="w-full cursor-pointer">
                    Log in
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="default" className="w-full cursor-pointer">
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
