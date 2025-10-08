import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  const handleReturnHome = () => {
    if (!user) {
      navigate("/");
    } else if (user.role === "ADMIN") {
      navigate("/admin/dashboard");
    } else if (user.role === "FARMER") {
      navigate("/farmer/dashboard");
    } else if (user.role === "VENDOR") {
      navigate("/vendor/dashboard");
    } else if (user.role === "BUYER") {
      navigate("/marketplace");
    } else {
      navigate("/");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <Button onClick={handleReturnHome} variant="default">
          Return to Home
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
