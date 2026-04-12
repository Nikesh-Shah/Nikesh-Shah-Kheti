import { beforeAll, describe, expect, test } from '@jest/globals';

process.env.ESEWA_SECRET_KEY = 'test_secret';
process.env.ESEWA_PRODUCT_CODE = 'EPAYTEST';
process.env.ESEWA_PAYMENT_URL = 'https://example.com/pay';
process.env.ESEWA_STATUS_URL = 'https://example.com/status';
process.env.BACKEND_URL = 'http://localhost:5000';
process.env.FRONTEND_URL = 'http://localhost:5173';

let initiateEsewaPayment;
let verifyEsewaPayment;

beforeAll(async () => {
  const mod = await import('../services/esewaService.js');
  initiateEsewaPayment = mod.initiateEsewaPayment;
  verifyEsewaPayment = mod.verifyEsewaPayment;
});

describe('esewaService unit tests', () => {
  test('initiateEsewaPayment returns expected payload and verifiable signature', () => {
    const result = initiateEsewaPayment(123, 1500);

    expect(result.paymentUrl).toBe('https://example.com/pay');
    expect(result.formData.product_code).toBe('EPAYTEST');
    expect(result.formData.total_amount).toBe('1500');
    expect(result.formData.transaction_uuid).toMatch(/^\d{8}-\d{6}-123$/);
    expect(result.formData.success_url).toBe('http://localhost:5000/api/payments/esewa/verify');
    expect(result.formData.failure_url).toBe('http://localhost:5173/payment/esewa/failure?order_id=123');
    expect(verifyEsewaPayment(result.formData)).toBe(true);
  });

  test('verifyEsewaPayment returns false when signed value is tampered', () => {
    const result = initiateEsewaPayment(55, 999);
    const tamperedPayload = {
      ...result.formData,
      total_amount: '1000',
    };

    expect(verifyEsewaPayment(tamperedPayload)).toBe(false);
  });
});
