import crypto from 'crypto';

const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q';
const ESEWA_PRODUCT_CODE = process.env.ESEWA_PRODUCT_CODE || 'EPAYTEST';
const ESEWA_PAYMENT_URL = process.env.ESEWA_PAYMENT_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
const ESEWA_STATUS_URL = process.env.ESEWA_STATUS_URL || 'https://rc.esewa.com.np/api/epay/transaction/status/';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';


const generateSignature = (message) => {
  const hmac = crypto.createHmac('sha256', ESEWA_SECRET_KEY);
  hmac.update(message);
  return hmac.digest('base64');
};


const generateTransactionUUID = (orderId) => {
  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const timeStr = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
  return `${dateStr}-${timeStr}-${orderId}`;
};


export const initiateEsewaPayment = (orderId, amount) => {
  const transactionUUID = generateTransactionUUID(orderId);
  const totalAmount = amount;
  const taxAmount = 0;
  const productServiceCharge = 0;
  const productDeliveryCharge = 0;

  const signatureMessage = `total_amount=${totalAmount},transaction_uuid=${transactionUUID},product_code=${ESEWA_PRODUCT_CODE}`;
  const signature = generateSignature(signatureMessage);

  console.log('[eSewa] Signature message:', signatureMessage);
  console.log('[eSewa] Generated signature:', signature);

  return {
    paymentUrl: ESEWA_PAYMENT_URL,
    formData: {
      amount: String(totalAmount),
      tax_amount: String(taxAmount),
      product_service_charge: String(productServiceCharge),
      product_delivery_charge: String(productDeliveryCharge),
      product_code: ESEWA_PRODUCT_CODE,
      total_amount: String(totalAmount),
      transaction_uuid: transactionUUID,
      signed_field_names: 'total_amount,transaction_uuid,product_code',
      signature,
      success_url: `${BACKEND_URL}/api/payments/esewa/verify`,
      failure_url: `${FRONTEND_URL}/payment/esewa/failure?order_id=${orderId}`,
    },
  };
};


export const verifyEsewaPayment = (responseData) => {
  const { signed_field_names, signature } = responseData;

  if (!signed_field_names || !signature) {
    return false;
  }

  const fields = signed_field_names.split(',');
  const signatureMessage = fields
    .map((field) => `${field}=${responseData[field]}`)
    .join(',');

  const expectedSignature = generateSignature(signatureMessage);
  return expectedSignature === signature;
};


export const checkTransactionStatus = async (transactionUUID, totalAmount) => {
  const url = `${ESEWA_STATUS_URL}?product_code=${ESEWA_PRODUCT_CODE}&total_amount=${totalAmount}&transaction_uuid=${transactionUUID}`;

  const response = await fetch(url);
  const data = await response.json();
  return data;
};
