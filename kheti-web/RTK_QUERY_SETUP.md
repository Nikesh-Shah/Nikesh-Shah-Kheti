# Redux Toolkit Query API Setup

This project uses Redux Toolkit Query (RTK Query) to manage all API calls to the backend.

## Setup Complete ✅

All your backend APIs have been configured with Redux Toolkit Query!

## Files Created

```
src/
├── store/
│   ├── store.js                      # Redux store configuration
│   └── api/
│       ├── baseApi.js                # Base API configuration
│       ├── authApi.js                # Authentication endpoints
│       ├── mlApi.js                  # Machine Learning endpoints
│       ├── productApi.js             # Product CRUD endpoints
│       ├── categoryApi.js            # Category CRUD endpoints
│       ├── cartApi.js                # Shopping cart endpoints
│       ├── orderApi.js               # Order management endpoints
│       ├── paymentApi.js             # Payment endpoints
│       ├── deviceApi.js              # IoT device endpoints
│       └── sensorReadingApi.js       # Sensor data endpoints
└── examples/
    └── ApiUsageExamples.jsx          # Complete usage examples
```

## Environment Setup

1. Create a `.env` file in the root of `kheti-web`:
```bash
VITE_API_URL=http://localhost:5000
```

2. The `.env.example` file has been created as a template.

## Available APIs

### 1. **Auth API** (`authApi.js`)
- `useRegisterMutation()` - Register new user
- `useLoginMutation()` - Login user
- `useCompleteOAuthProfileMutation()` - Complete OAuth profile
- `useLazyGoogleAuthQuery()` - Initiate Google OAuth

### 2. **Product API** (`productApi.js`)
- `useGetAllProductsQuery()` - Fetch all products
- `useGetProductByIdQuery(id)` - Fetch single product
- `useCreateProductMutation()` - Create new product
- `useUpdateProductMutation()` - Update product
- `useDeleteProductMutation()` - Delete product

### 3. **Category API** (`categoryApi.js`)
- `useGetAllCategoriesQuery()` - Fetch all categories
- `useGetCategoryByIdQuery(id)` - Fetch single category
- `useCreateCategoryMutation()` - Create category (Admin only)
- `useUpdateCategoryMutation()` - Update category (Admin only)
- `useDeleteCategoryMutation()` - Delete category (Admin only)

### 4. **Cart API** (`cartApi.js`)
- `useGetCartByUserIdQuery(userId)` - Get user's cart
- `useCreateCartMutation()` - Create/Add to cart
- `useUpdateCartMutation()` - Update cart items
- `useDeleteCartMutation()` - Remove from cart

### 5. **Order API** (`orderApi.js`)
- `useGetOrdersByUserIdQuery(userId)` - Get user's orders
- `useGetOrderByIdQuery(id)` - Get single order
- `useCreateOrderMutation()` - Create order
- `useUpdateOrderMutation()` - Update order status
- `useDeleteOrderMutation()` - Cancel order

### 6. **Payment API** (`paymentApi.js`)
- `useGetPaymentByOrderIdQuery(orderId)` - Get payment for order
- `useCreatePaymentMutation()` - Create payment
- `useUpdatePaymentMutation()` - Update payment status

### 7. **Device API** (`deviceApi.js`) - IoT Devices
- `useGetDevicesByFarmerIdQuery(farmerId)` - Get farmer's devices
- `useGetDeviceByHardwareIdQuery(hwId)` - Get device by hardware ID
- `useCreateDeviceMutation()` - Register new device
- `useUpdateDeviceMutation()` - Update device info
- `useDeleteDeviceMutation()` - Remove device

### 8. **Sensor Reading API** (`sensorReadingApi.js`)
- `useGetSensorReadingsByDeviceIdQuery(deviceId)` - Get all readings
- `useGetLatestSensorReadingQuery(deviceId)` - Get latest reading
- `useCreateSensorReadingMutation()` - Record new reading

### 9. **ML API** (`mlApi.js`) - Machine Learning
- `useGetCropPredictionMutation()` - Get crop prediction (Farmer)
- `useGetAllPredictionsQuery()` - Get all predictions (Admin)
- `useGetPredictionsByFarmerQuery(farmerId)` - Get farmer's predictions
- `useGetMLHealthQuery()` - Check ML service health
- `useGetMLServiceStatusQuery()` - Get ML service status (Admin)

## Basic Usage

### 1. Query (GET) - Automatic fetching
```jsx
import { useGetAllProductsQuery } from './store/api/productApi';

function ProductList() {
  const { data: products, isLoading, error } = useGetAllProductsQuery();

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {products?.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  );
}
```

### 2. Mutation (POST/PUT/DELETE) - Manual triggering
```jsx
import { useCreateProductMutation } from './store/api/productApi';

function CreateProduct() {
  const [createProduct, { isLoading }] = useCreateProductMutation();

  const handleSubmit = async (formData) => {
    try {
      const result = await createProduct(formData).unwrap();
      console.log('Success:', result);
    } catch (error) {
      console.error('Failed:', error);
    }
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

### 3. Lazy Query - Manual fetching
```jsx
import { useLazyGetProductByIdQuery } from './store/api/productApi';

function ProductDetail() {
  const [trigger, { data, isLoading }] = useLazyGetProductByIdQuery();

  const handleFetch = (id) => {
    trigger(id); // Fetch when needed
  };

  return <button onClick={() => handleFetch('123')}>Load Product</button>;
}
```

## Key Features

### Automatic Caching
RTK Query automatically caches responses and reuses them when the same data is requested.

### Automatic Refetching
When you create, update, or delete data, related queries are automatically refetched to stay in sync.

### Loading & Error States
Each hook provides `isLoading`, `isFetching`, `isSuccess`, and `error` states.

### Authentication
The base API is configured to:
- Include cookies automatically (`credentials: 'include'`)
- Send Authorization header with token from localStorage
- Work with your backend authentication middleware

## Advanced Usage

### Conditional Queries
```jsx
const { data } = useGetProductByIdQuery(productId, {
  skip: !productId, // Don't fetch if no ID
});
```

### Polling (Auto-refresh)
```jsx
const { data } = useGetLatestSensorReadingQuery(deviceId, {
  pollingInterval: 5000, // Refetch every 5 seconds
});
```

### Manual Refetch
```jsx
const { data, refetch } = useGetAllProductsQuery();

<button onClick={refetch}>Refresh</button>
```

### Optimistic Updates
```jsx
const [updateProduct] = useUpdateProductMutation();

await updateProduct({
  id: '123',
  price: 999
}).unwrap();
// The UI updates immediately, then syncs with server response
```

## Error Handling

```jsx
const [login, { error, isError }] = useLoginMutation();

const handleLogin = async (credentials) => {
  try {
    await login(credentials).unwrap();
  } catch (err) {
    if (err.status === 401) {
      console.log('Invalid credentials');
    } else if (err.status === 500) {
      console.log('Server error');
    }
  }
};
```

## Complete Examples

Check `src/examples/ApiUsageExamples.jsx` for complete working examples of all APIs!

## Next Steps

1. ✅ Redux Toolkit & React Redux installed
2. ✅ Store configured with all API slices
3. ✅ Provider added to main.jsx
4. ✅ All backend routes mapped to RTK Query
5. ✅ Usage examples created

**You're all set!** Start using these hooks in your components. The API will automatically handle:
- Loading states
- Error handling
- Caching
- Automatic refetching
- Request deduplication

## Need Help?

- RTK Query Docs: https://redux-toolkit.js.org/rtk-query/overview
- Examples: Check `src/examples/ApiUsageExamples.jsx`
