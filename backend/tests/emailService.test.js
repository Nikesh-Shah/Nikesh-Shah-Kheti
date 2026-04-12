import { beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';

const mockSendMail = jest.fn();
const mockCreateTransporter = jest.fn(() => ({
  sendMail: mockSendMail,
}));

jest.unstable_mockModule('../config/email.js', () => ({
  createTransporter: mockCreateTransporter,
  emailConfig: {
    from: {
      name: 'Kheti Platform',
      address: 'noreply@kheti.com',
    },
  },
}));

let sendPasswordResetEmail;
let sendPasswordResetConfirmation;

beforeAll(async () => {
  const mod = await import('../services/emailService.js');
  sendPasswordResetEmail = mod.sendPasswordResetEmail;
  sendPasswordResetConfirmation = mod.sendPasswordResetConfirmation;
});

beforeEach(() => {
  mockSendMail.mockReset();
  mockCreateTransporter.mockClear();
});

describe('emailService unit tests', () => {
  test('sendPasswordResetEmail sends message and returns success payload', async () => {
    mockSendMail.mockResolvedValueOnce({ messageId: 'msg-otp-1' });

    const result = await sendPasswordResetEmail('user@example.com', '123456', 'Nikesh');

    expect(mockCreateTransporter).toHaveBeenCalledTimes(1);
    expect(mockSendMail).toHaveBeenCalledTimes(1);
    expect(mockSendMail.mock.calls[0][0]).toMatchObject({
      to: 'user@example.com',
      subject: 'Password Reset OTP - Kheti Platform',
    });
    expect(result).toEqual({ success: true, messageId: 'msg-otp-1' });
  });

  test('sendPasswordResetConfirmation returns success false on send failure', async () => {
    mockSendMail.mockRejectedValueOnce(new Error('smtp down'));

    const result = await sendPasswordResetConfirmation('user@example.com', 'Nikesh');

    expect(result).toEqual({ success: false });
  });

  test('sendPasswordResetEmail throws standardized error on failure', async () => {
    mockSendMail.mockRejectedValueOnce(new Error('smtp down'));

    await expect(sendPasswordResetEmail('user@example.com', '123456', 'Nikesh')).rejects.toThrow(
      'Failed to send password reset OTP email'
    );
  });
});
