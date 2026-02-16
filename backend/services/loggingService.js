import prisma from '../config/prismaClient.js';

// Log Categories
export const LogActions = {
  // Authentication
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_REGISTER: 'USER_REGISTER',
  PASSWORD_CHANGE: 'PASSWORD_CHANGE',
  
  // User Management
  USER_CREATE: 'USER_CREATE',
  USER_UPDATE: 'USER_UPDATE',
  USER_DELETE: 'USER_DELETE',
  PROFILE_UPDATE: 'PROFILE_UPDATE',
  
  // Product Management
  PRODUCT_CREATE: 'PRODUCT_CREATE',
  PRODUCT_UPDATE: 'PRODUCT_UPDATE',
  PRODUCT_DELETE: 'PRODUCT_DELETE',
  PRODUCT_STATUS_CHANGE: 'PRODUCT_STATUS_CHANGE',
  
  // Order Management
  ORDER_CREATE: 'ORDER_CREATE',
  ORDER_UPDATE: 'ORDER_UPDATE',
  ORDER_STATUS_CHANGE: 'ORDER_STATUS_CHANGE',
  ORDER_CANCEL: 'ORDER_CANCEL',
  
  // Payment Transactions
  PAYMENT_INITIATED: 'PAYMENT_INITIATED',
  PAYMENT_SUCCESS: 'PAYMENT_SUCCESS',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  PAYMENT_REFUND: 'PAYMENT_REFUND',
  
  // Device Management
  DEVICE_REGISTER: 'DEVICE_REGISTER',
  DEVICE_UPDATE: 'DEVICE_UPDATE',
  DEVICE_DELETE: 'DEVICE_DELETE',
  DEVICE_STATUS_CHANGE: 'DEVICE_STATUS_CHANGE',
  
  // Category Management
  CATEGORY_CREATE: 'CATEGORY_CREATE',
  CATEGORY_UPDATE: 'CATEGORY_UPDATE',
  CATEGORY_DELETE: 'CATEGORY_DELETE',
  
  // Cart & Wishlist
  CART_ADD: 'CART_ADD',
  CART_REMOVE: 'CART_REMOVE',
  WISHLIST_ADD: 'WISHLIST_ADD',
  WISHLIST_REMOVE: 'WISHLIST_REMOVE',
  
  // System Activities
  SENSOR_READING: 'SENSOR_READING',
  AI_RECOMMENDATION: 'AI_RECOMMENDATION',
  CHAT_MESSAGE: 'CHAT_MESSAGE',
  NOTIFICATION_SENT: 'NOTIFICATION_SENT',
  
  // Admin Actions
  ADMIN_ACCESS: 'ADMIN_ACCESS',
  SETTINGS_CHANGE: 'SETTINGS_CHANGE',
  DATA_EXPORT: 'DATA_EXPORT',
  SYSTEM_MAINTENANCE: 'SYSTEM_MAINTENANCE',
};

/**
 * Create a new activity log entry
 * @param {Object} logData - Log data object
 * @param {number|null} logData.userId - User ID (null for system actions)
 * @param {string} logData.action - Action performed (use LogActions constants)
 * @param {string|null} logData.entityType - Type of entity affected (e.g., 'Product', 'Order')
 * @param {number|null} logData.entityId - ID of the affected entity
 * @param {Object|string|null} logData.details - Additional details (will be stringified if object)
 * @param {string|null} logData.ipAddress - IP address of the request
 * @param {string|null} logData.userAgent - User agent string
 */
export const createLog = async (logData) => {
  try {
    const {
      userId = null,
      action,
      entityType = null,
      entityId = null,
      details = null,
      ipAddress = null,
      userAgent = null,
    } = logData;

    // Convert details to JSON string if it's an object
    const detailsString = details && typeof details === 'object' 
      ? JSON.stringify(details) 
      : details;

    const log = await prisma.activityLog.create({
      data: {
        user_id: userId,
        action,
        entity_type: entityType,
        entity_id: entityId,
        details: detailsString,
        ip_address: ipAddress,
        user_agent: userAgent,
      },
    });

    return log;
  } catch (error) {
    console.error('Failed to create activity log:', error.message);
    return null;
  }
};

/**
 * Log authentication activity
 */
export const logAuth = async (userId, action, ipAddress, userAgent, details = null) => {
  return createLog({
    userId,
    action,
    entityType: 'User',
    entityId: userId,
    details,
    ipAddress,
    userAgent,
  });
};

/**
 * Log transaction (order/payment)
 */
export const logTransaction = async (userId, action, entityType, entityId, details, ipAddress = null) => {
  return createLog({
    userId,
    action,
    entityType,
    entityId,
    details,
    ipAddress,
  });
};

/**
 * Log CRUD operation
 */
export const logCRUD = async (userId, action, entityType, entityId, details = null) => {
  return createLog({
    userId,
    action,
    entityType,
    entityId,
    details,
  });
};


export const logSystemActivity = async (action, details) => {
  return createLog({
    userId: null,
    action,
    details,
  });
};

/**
 * Helper to extract IP and User-Agent from Express request
 */
export const getRequestMetadata = (req) => {
  let ipAddress = req.ip || req.connection?.remoteAddress || null;
  
  // Convert IPv6 localhost to IPv4
  if (ipAddress === '::1' || ipAddress === '::ffff:127.0.0.1') {
    ipAddress = '127.0.0.1';
  }
  
  // Remove IPv6 prefix if present
  if (ipAddress && ipAddress.startsWith('::ffff:')) {
    ipAddress = ipAddress.replace('::ffff:', '');
  }
  
  return {
    ipAddress,
    userAgent: req.get('user-agent') || null,
  };
};

export default {
  createLog,
  logAuth,
  logTransaction,
  logCRUD,
  logSystemActivity,
  getRequestMetadata,
  LogActions,
};
