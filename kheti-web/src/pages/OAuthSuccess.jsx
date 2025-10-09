import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDispatch } from "react-redux";
import { setCredentials } from "@/store/slices/authSlice";
import '../App.css';

const OAuthSuccess = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const [showSuccess, setShowSuccess] = useState(false);
  const token = searchParams.get('token');
  const accountExists = searchParams.get('accountExists');

  useEffect(() => {
    // If account already exists, don't auto-redirect
    if (accountExists === 'true') {
      return;
    }

    if (!token) {
      navigate('/login');
      return;
    }

    // Decode token to get basic info
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      // Fetch full user data from backend
      fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
        .then(res => res.json())
        .then(data => {
          if (data.user) {
            // Save to Redux store (which also saves to localStorage)
            dispatch(setCredentials({
              user: data.user,
              token: token
            }));

            // Show loader for 1 second
            setTimeout(() => {
              setShowSuccess(true);
              
              // Show success message for 1 second, then redirect
              setTimeout(() => {
                if (data.user.role === 'FARMER') {
                  navigate('/farmer/dashboard');
                } else if (data.user.role === 'VENDOR') {
                  navigate('/vendor/dashboard');
                } else if (data.user.role === 'BUYER') {
                  navigate('/marketplace');
                } else if (data.user.role === 'ADMIN') {
                  navigate('/admin/dashboard');
                } else {
                  navigate('/');
                }
              }, 1000);
            }, 1000);
          } else {
            // Fallback: save token and basic info from JWT
            dispatch(setCredentials({
              user: payload,
              token: token
            }));

            setTimeout(() => {
              setShowSuccess(true);
              setTimeout(() => {
                if (payload.role === 'FARMER') {
                  navigate('/farmer/dashboard');
                } else if (payload.role === 'VENDOR') {
                  navigate('/vendor/dashboard');
                } else if (payload.role === 'BUYER') {
                  navigate('/marketplace');
                } else if (payload.role === 'ADMIN') {
                  navigate('/admin/dashboard');
                } else {
                  navigate('/');
                }
              }, 1000);
            }, 1000);
          }
        })
        .catch(err => {
          console.error('Failed to fetch user:', err);
          // Fallback: save token and basic info from JWT
          dispatch(setCredentials({
            user: payload,
            token: token
          }));

          setTimeout(() => {
            setShowSuccess(true);
            setTimeout(() => {
              if (payload.role === 'FARMER') {
                navigate('/farmer/dashboard');
              } else if (payload.role === 'VENDOR') {
                navigate('/vendor/dashboard');
              } else if (payload.role === 'BUYER') {
                navigate('/marketplace');
              } else if (payload.role === 'ADMIN') {
                navigate('/admin/dashboard');
              } else {
                navigate('/');
              }
            }, 1000);
          }, 1000);
        });
    } catch (err) {
      console.error('Invalid token:', err);
      navigate('/login');
    }
  }, [token, accountExists, navigate, dispatch]);

  // Account already exists UI
  if (accountExists === 'true') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-fade-in">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <img src="/khetipng4.png" alt="Kheti Logo" className="h-16 w-auto" />
          </div>

          <Card className="border-0 shadow-xl">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
                  <AlertCircle className="h-10 w-10 text-destructive" />
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  Account Already Exists
                </h2>
                <p className="text-muted-foreground mb-6">
                  An account with this Google email already exists. Please sign in instead.
                </p>
                <Link to="/login">
                  <Button className="w-full" size="lg">
                    Go to Sign In Page
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <img src="/khetipng4.png" alt="Kheti Logo" className="h-16 w-auto" />
        </div>

        <Card className="border-0 shadow-xl">
          <CardContent className="pt-4">
            {!showSuccess ? (
              <div className="text-center py-8">
                <Loader2 className="h-16 w-16 mx-auto text-primary animate-spin mb-4" />
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  Signing you in...
                </h2>
                <p className="text-muted-foreground">
                  Please wait while we complete your authentication
                </p>
              </div>
            ) : (
              <div className="text-center py-8 animate-fade-in">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                  <CheckCircle2 className="h-10 w-10 text-primary" />
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  Success!
                </h2>
                <p className="text-muted-foreground">
                  Account authenticated successfully. Redirecting...
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OAuthSuccess;
