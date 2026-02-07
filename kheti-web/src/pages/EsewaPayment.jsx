import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const EsewaSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('order_id');
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/buyer/orders');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="mx-auto w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Payment Successful!</h1>
          <p className="text-muted-foreground">
            Your eSewa payment has been verified and your order has been confirmed.
          </p>
          {orderId && (
            <p className="text-sm text-muted-foreground">
              Order ID: <span className="font-medium text-foreground">#{orderId}</span>
            </p>
          )}
        </div>

        <div className="bg-muted/50 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">
            Redirecting to your orders in <span className="font-bold text-foreground">{countdown}</span> seconds...
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Button onClick={() => navigate('/buyer/orders')} className="w-full">
            <ShoppingBag className="h-4 w-4 mr-2" />
            View My Orders
          </Button>
          <Button variant="outline" onClick={() => navigate('/marketplace')} className="w-full">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Continue Shopping
          </Button>
        </div>
      </div>
    </div>
  );
};

const EsewaFailure = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('order_id');
  const error = searchParams.get('error');

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="mx-auto w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <XCircle className="h-12 w-12 text-red-600 dark:text-red-400" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Payment Failed</h1>
          <p className="text-muted-foreground">
            Your eSewa payment could not be completed. Please try again or choose a different payment method.
          </p>
          {error && (
            <p className="text-sm text-red-500">
              {decodeURIComponent(error)}
            </p>
          )}
          {orderId && (
            <p className="text-sm text-muted-foreground">
              Order ID: <span className="font-medium text-foreground">#{orderId}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <Button onClick={() => navigate('/marketplace')} className="w-full">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Marketplace
          </Button>
          <Button variant="outline" onClick={() => navigate('/buyer/orders')} className="w-full">
            <ShoppingBag className="h-4 w-4 mr-2" />
            View My Orders
          </Button>
        </div>
      </div>
    </div>
  );
};

export { EsewaSuccess, EsewaFailure };
