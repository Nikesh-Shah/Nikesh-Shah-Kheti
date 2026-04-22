import { createTransporter, emailConfig } from '../config/email.js';

/**
 * @param {string} email - Recipient email address
 * @param {string} otp - 6-digit OTP code
 * @param {string} userName - User's name
 */
export const sendPasswordResetEmail = async (email, otp, userName) => {
  try {
    const transporter = createTransporter();
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .container {
            background-color: #f9f9f9;
            border-radius: 10px;
            padding: 30px;
            border: 1px solid #ddd;
          }
          .header {
            background-color: #0b662c;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 10px 10px 0 0;
            margin: -30px -30px 20px -30px;
          }
          .otp-box {
            background-color: #fff;
            border: 3px dashed #0b662c;
            border-radius: 10px;
            padding: 30px;
            text-align: center;
            margin: 30px 0;
          }
          .otp-code {
            font-size: 48px;
            font-weight: bold;
            color: #22c55e;
            letter-spacing: 10px;
            font-family: 'Courier New', monospace;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            font-size: 12px;
            color: #666;
          }
          .warning {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Kheti - Password Reset OTP</h1>
          </div>
          
          <p>Hello ${userName || 'User'},</p>
          
          <p>We received a request to reset your password for your Kheti account. Use the OTP code below to reset your password:</p>
          
          <div class="otp-box">
            <div style="color: #666; font-size: 14px; margin-bottom: 10px;">Your OTP Code</div>
            <div class="otp-code">${otp}</div>
          </div>
          
          <p style="text-align: center; color: #666;">Enter this code on the password reset page to continue.</p>
          
          <div class="warning">
            <strong> Security Notice:</strong>
            <ul>
              <li>This OTP will expire in <strong>10 minutes</strong></li>
              <li>Can only be used once</li>
              <li>Never share this code with anyone</li>
              <li>If you didn't request this, please ignore this email</li>
            </ul>
          </div>
          
          <div class="footer">
            <p>This is an automated email from Kheti Platform. Please do not reply to this email.</p>
            <p>If you need help, contact our support team.</p>
            <p>&copy; 2026 Kheti Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Hello ${userName || 'User'},

We received a request to reset your password for your Kheti account.

Your OTP Code: ${otp}

This OTP will expire in 10 minutes and can only be used once.

If you didn't request this password reset, you can safely ignore this email.

Never share this code with anyone.

Best regards,
Kheti Platform Team
    `;

    const mailOptions = {
      from: `"${emailConfig.from.name}" <${emailConfig.from.address}>`,
      to: email,
      subject: 'Password Reset OTP - Kheti Platform',
      text: textContent,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Password reset OTP email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Failed to send password reset OTP email:', error);
    throw new Error('Failed to send password reset OTP email');
  }
};

/**
 * @param {string} email - Recipient email address
 * @param {string} userName - User's name
 */
export const sendPasswordResetConfirmation = async (email, userName) => {
  try {
    const transporter = createTransporter();
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .container {
            background-color: #f9f9f9;
            border-radius: 10px;
            padding: 30px;
            border: 1px solid #ddd;
          }
          .header {
            background-color: #0b662c;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 10px 10px 0 0;
            margin: -30px -30px 20px -30px;
          }
          .success-icon {
            font-size: 48px;
            color: #0b662c;
            text-align: center;
            margin: 20px 0;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            font-size: 12px;
            color: #666;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1> Kheti Platform</h1>
          </div>
          
          <div class="success-icon"></div>
          
          <h2 style="text-align: center; color: #0b662c;">Password Successfully Reset</h2>
          
          <p>Hello ${userName || 'User'},</p>
          
          <p>Your password has been successfully reset. You can now log in to your Kheti account using your new password.</p>
          
          <p>If you did not perform this action, please contact our support team immediately as your account may be compromised.</p>
          
          <p><strong>Security Tips:</strong></p>
          <ul>
            <li>Use a strong, unique password</li>
            <li>Don't share your password with anyone</li>
            <li>Enable two-factor authentication if available</li>
          </ul>
          
          <div class="footer">
            <p>This is an automated email from Kheti Platform. Please do not reply to this email.</p>
            <p>&copy; 2026 Kheti Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Hello ${userName || 'User'},

Your password has been successfully reset. You can now log in to your Kheti account using your new password.

If you did not perform this action, please contact our support team immediately.

Best regards,
Kheti Platform Team
    `;

    const mailOptions = {
      from: `"${emailConfig.from.name}" <${emailConfig.from.address}>`,
      to: email,
      subject: 'Password Reset Successful - Kheti Platform',
      text: textContent,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Password confirmation email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Failed to send confirmation email:', error);
    return { success: false };
  }
};

/**
 * @param {object} payload
 * @param {string} payload.name
 * @param {string} payload.email
 * @param {string} payload.subject
 * @param {string} payload.message
 */
export const sendContactMessage = async ({ name, email, subject, message }) => {
  try {
    const transporter = createTransporter();
    const recipient = process.env.CONTACT_RECEIVER_EMAIL || emailConfig.from.address;

    const textContent = `
New contact form submission

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
    `;

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif; color: #222; line-height: 1.6;">
        <h2>New contact form submission</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-line;">${message}</p>
      </body>
      </html>
    `;

    const mailOptions = {
      from: `"${emailConfig.from.name}" <${emailConfig.from.address}>`,
      to: recipient,
      replyTo: email,
      subject: `[Contact] ${subject}`,
      text: textContent,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Contact message sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Failed to send contact message:', error);
    throw new Error('Failed to send contact message');
  }
};

export default {
  sendPasswordResetEmail,
  sendPasswordResetConfirmation,
  sendContactMessage,
};
