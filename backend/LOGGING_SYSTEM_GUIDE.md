# Activity Logging System - Integration Guide

## Overview
The activity logging system tracks all important transactions and system activities for admin monitoring and audit trails.

## Database Schema
```prisma
model ActivityLog {
  log_id      Int      @id @default(autoincrement())
  user_id     Int?
  action      String
  entity_type String?
  entity_id   Int?
  details     String?
  ip_address  String?
  user_agent  String?
  created_at  DateTime @default(now())
  user        User?    @relation(fields: [user_id], references: [user_id])
}
```

## API Endpoints

### 1. Get Activity Logs
```
GET /api/logs?page=1&limit=50&userId=123&action=ORDER_CREATE&startDate=2026-01-01
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 50)
- `userId`: Filter by user ID
- `action`: Filter by action type (see LogActions)
- `entityType`: Filter by entity type (Product, Order, etc.)
- `startDate`: Filter logs after this date
- `endDate`: Filter logs before this date
- `search`: Search in details field

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "log_id": 1,
      "user_id": 123,
      "action": "ORDER_CREATE",
      "entity_type": "Order",
      "entity_id": 456,
      "details": "{\"total_amount\":1500,\"items\":3}",
      "ip_address": "192.168.1.1",
      "user_agent": "Mozilla/5.0...",
      "created_at": "2026-01-25T10:30:00Z",
      "user_name": "John Doe",
      "user_email": "john@example.com",
      "user_role": "BUYER"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "totalPages": 3
  }
}
```

### 2. Get Log Statistics
```
GET /api/logs/stats?startDate=2026-01-01&endDate=2026-01-31
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalLogs": 1250,
    "logsByAction": [
      {"action": "USER_LOGIN", "count": 450},
      {"action": "ORDER_CREATE", "count": 120},
      {"action": "PRODUCT_CREATE", "count": 85}
    ],
    "logsByEntity": [
      {"entityType": "Order", "count": 320},
      {"entityType": "Product", "count": 250}
    ],
    "topUsers": [
      {
        "user_id": 123,
        "count": 45,
        "email": "john@example.com",
        "role": "FARMER",
        "name": "John Doe"
      }
    ]
  }
}
```

### 3. Get Available Log Actions
```
GET /api/logs/actions
```

### 4. Export Logs
```
GET /api/logs/export?startDate=2026-01-01&endDate=2026-01-31
```

### 5. Cleanup Old Logs (Admin Only)
```
DELETE /api/logs/cleanup?daysToKeep=90
```

## Log Action Types

### Authentication
- `USER_LOGIN`
- `USER_LOGOUT`
- `USER_REGISTER`
- `PASSWORD_CHANGE`

### User Management
- `USER_CREATE`
- `USER_UPDATE`
- `USER_DELETE`
- `PROFILE_UPDATE`

### Product Management
- `PRODUCT_CREATE`
- `PRODUCT_UPDATE`
- `PRODUCT_DELETE`
- `PRODUCT_STATUS_CHANGE`

### Order Management
- `ORDER_CREATE`
- `ORDER_UPDATE`
- `ORDER_STATUS_CHANGE`
- `ORDER_CANCEL`

### Payment Transactions
- `PAYMENT_INITIATED`
- `PAYMENT_SUCCESS`
- `PAYMENT_FAILED`
- `PAYMENT_REFUND`

### Device Management
- `DEVICE_REGISTER`
- `DEVICE_UPDATE`
- `DEVICE_DELETE`
- `DEVICE_STATUS_CHANGE`

### Other Actions
- `CATEGORY_CREATE/UPDATE/DELETE`
- `CART_ADD/REMOVE`
- `WISHLIST_ADD/REMOVE`
- `SENSOR_READING`
- `AI_RECOMMENDATION`
- `CHAT_MESSAGE`
- `NOTIFICATION_SENT`
- `ADMIN_ACCESS`
- `SETTINGS_CHANGE`
- `DATA_EXPORT`

## How to Integrate Logging in Controllers

### Example 1: Log User Login
```javascript
import { logAuth, LogActions, getRequestMetadata } from '../services/loggingService.js';

export const login = async (req, res) => {
  try {
    // ... authentication logic ...
    const user = await authenticateUser(email, password);
    
    // Log the login
    const { ipAddress, userAgent } = getRequestMetadata(req);
    await logAuth(
      user.user_id,
      LogActions.USER_LOGIN,
      ipAddress,
      userAgent,
      { email: user.email }
    );
    
    return res.status(200).json({ success: true, user });
  } catch (error) {
    // ... error handling ...
  }
};
```

### Example 2: Log Order Creation
```javascript
import { logTransaction, LogActions } from '../services/loggingService.js';

export const createOrder = async (req, res) => {
  try {
    const order = await prisma.order.create({ /* ... */ });
    
    // Log the transaction
    await logTransaction(
      req.user.user_id,
      LogActions.ORDER_CREATE,
      'Order',
      order.order_id,
      {
        total_amount: order.total_amount,
        item_count: orderItems.length,
        status: order.status
      },
      req.ip
    );
    
    return res.status(201).json({ success: true, order });
  } catch (error) {
    // ... error handling ...
  }
};
```

### Example 3: Log Product Updates
```javascript
import { logCRUD, LogActions } from '../services/loggingService.js';

export const updateProduct = async (req, res) => {
  try {
    const product = await prisma.product.update({ /* ... */ });
    
    // Log the CRUD operation
    await logCRUD(
      req.user.user_id,
      LogActions.PRODUCT_UPDATE,
      'Product',
      product.product_id,
      {
        name: product.name,
        price: product.price,
        status: product.status
      }
    );
    
    return res.status(200).json({ success: true, product });
  } catch (error) {
    // ... error handling ...
  }
};
```

### Example 4: Log Payment Status
```javascript
import { logTransaction, LogActions } from '../services/loggingService.js';

export const processPayment = async (req, res) => {
  try {
    const payment = await createPayment(/* ... */);
    
    // Log payment based on status
    const action = payment.status === 'COMPLETED' 
      ? LogActions.PAYMENT_SUCCESS 
      : LogActions.PAYMENT_FAILED;
    
    await logTransaction(
      payment.user_id,
      action,
      'Payment',
      payment.payment_id,
      {
        order_id: payment.order_id,
        amount: payment.amount,
        method: payment.payment_method,
        status: payment.status
      }
    );
    
    return res.status(200).json({ success: true, payment });
  } catch (error) {
    // ... error handling ...
  }
};
```

### Example 5: Log System Activity (No User)
```javascript
import { logSystemActivity, LogActions } from '../services/loggingService.js';

export const receiveSensorData = async (req, res) => {
  try {
    const reading = await prisma.sensorReading.create({ /* ... */ });
    
    // Log system activity (no user associated)
    await logSystemActivity(
      LogActions.SENSOR_READING,
      {
        device_id: reading.device_id,
        temperature: reading.temperature,
        humidity: reading.humidity
      }
    );
    
    return res.status(201).json({ success: true, reading });
  } catch (error) {
    // ... error handling ...
  }
};
```

## Best Practices

1. **Always use LogActions constants** instead of hardcoded strings
2. **Include meaningful details** in the details field for better audit trails
3. **Don't throw errors** if logging fails - the main operation should continue
4. **Log sensitive operations**: logins, deletions, status changes, payments
5. **Use getRequestMetadata()** helper to extract IP and User-Agent
6. **Keep details concise** - avoid storing entire request bodies
7. **Regular cleanup**: Schedule periodic cleanup of old logs to manage database size

## Viewing Logs in Admin Dashboard

The admin can:
- View all system activities with filters
- Search logs by user, action, date range
- See statistics and trends
- Export logs for external analysis
- Monitor most active users
- Track specific entity changes (orders, products, etc.)

## Security Considerations

- All log endpoints require authentication
- Consider adding role-based access (ADMIN only)
- IP addresses and user agents are stored for security audits
- Sensitive data should NOT be stored in details field (e.g., passwords, tokens)
- Regular backups of log data recommended
- Implement log retention policies based on compliance requirements

## Migration

Run the following command to create the ActivityLog table:
```bash
cd backend
npx prisma migrate dev --name add_activity_logging
```

After migration, the logging system will be fully functional.
