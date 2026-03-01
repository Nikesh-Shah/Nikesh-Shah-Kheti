import prisma from '../config/prismaClient.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { findOAuthByProviderAndProviderUserId, createOAuth } from '../services/userService.js';
import { sendPasswordResetEmail, sendPasswordResetConfirmation } from '../services/emailService.js';
import { logAuth, LogActions, getRequestMetadata } from '../services/loggingService.js';
import cloudinary from '../config/cloudinary.js';
import dotenv from 'dotenv';
dotenv.config();
import {
  MSG_USER_CREATED,
  MSG_EMAIL_EXISTS,
  MSG_SIGNUP_FAILED,
  MSG_MISSING_PROVINCE,
  MSG_MISSING_DISTRICT,
  MSG_INVALID_CREDENTIALS,
  MSG_LOGIN_FAILED,
  MSG_INVALID_EMAIL_FORMAT,
  MSG_PASSWORD_REQUIRED,
  MSG_PASSWORD_LENGTH,
  MSG_NAME_REQUIRED,
  MSG_PHONE_REQUIRED,
  MSG_PHONE_LENGTH,
  MSG_EMAIL_NOT_EXIST,
  MSG_PLEASE_LOGIN_WITH_GOOGLE,
  MSG_PROFILE_COMPLETED,
  MSG_FAILED_TO_COMPLETE_PROFILE,
  MSG_AUTHENTICATION_FAILED,
  MSG_OAUTH_FAILED
} from '../constants/message.constants.js';

export const register = async (req, res) => {
  try {
  const {
    email,
    password,
    role,
    first_name,
    last_name,    
    phone,
  } = req.body;
  
if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) return res.status(400).json({ error: MSG_INVALID_EMAIL_FORMAT });

if (!password) return res.status(400).json({ error: MSG_PASSWORD_REQUIRED });

if (password.length < 6) return res.status(400).json({ error: MSG_PASSWORD_LENGTH });

if (!first_name || !last_name) return res.status(400).json({ error: MSG_NAME_REQUIRED });

if (!phone) return res.status(400).json({ error: MSG_PHONE_REQUIRED });

if (!/^\d{10}$/.test(phone)) return res.status(400).json({ error: MSG_PHONE_LENGTH });


  let province, district, municipality;
  if (role === 'FARMER') {
    province = req.body.province;
    district = req.body.district;
    municipality = req.body.municipality;
    if (!province) return res.status(400).json({ error: MSG_MISSING_PROVINCE });
    if (!district) return res.status(400).json({ error: MSG_MISSING_DISTRICT });
  }

  
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: MSG_EMAIL_EXISTS });

    if (role == 'ADMIN') return res.status(400).json({ error: MSG_SIGNUP_FAILED });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        password_hash: hashedPassword,
        role,
      },
    });

    if (role ==='BUYER') {
      await prisma.buyer.create({
        data: {
          user_id: user.user_id,
          first_name,
          last_name,
          phone,

        },
      });
    }

    if (role === 'FARMER') {
      await prisma.farmer.create({
        data: {
          user_id: user.user_id,
          first_name,
          last_name,
          phone,
          province,
          district,
          municipality,
        },
      });
    }

    // Log registration
    const { ipAddress, userAgent } = getRequestMetadata(req);
    await logAuth(user.user_id, LogActions.USER_REGISTER, ipAddress, userAgent, `New ${role} registered`);

    res.status(201).json({ message: MSG_USER_CREATED, user: { id: user.user_id, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: MSG_SIGNUP_FAILED, details: err.message });
  }
};

export const login = async (req,res)=>{
  try{
    const {email,password}=req.body;
    const user = await prisma.user.findUnique({
      where:{email},
      include: {
        farmer: true,
        buyer: true
      }
    });
    if (!user) {
      return res.status(400).json({error: MSG_EMAIL_NOT_EXIST});
    }
    if (!user.password_hash) {
      return res.status(400).json({error: MSG_PLEASE_LOGIN_WITH_GOOGLE});
    }
    const isPasswordValid = await bcrypt.compare(password,user.password_hash);
    if (!isPasswordValid) {
      return res.status(400).json({error:MSG_INVALID_CREDENTIALS});
    }

    const token = jwt.sign(
      {userId:user.user_id,role:user.role},
      process.env.JWT_SECRET,
      {expiresIn:'1d'}
    );

    // Get first_name and last_name from the appropriate role table
    const firstName = user.role === 'FARMER' ? user.farmer?.first_name : user.buyer?.first_name;
    const lastName = user.role === 'FARMER' ? user.farmer?.last_name : user.buyer?.last_name;

    // Log successful login
    const { ipAddress, userAgent } = getRequestMetadata(req);
    await logAuth(user.user_id, LogActions.USER_LOGIN, ipAddress, userAgent, 'User logged in successfully');

    res.status(200)
    .cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, 
    })
    .json({
      token,
      user: {
        id: user.user_id,
        first_name: firstName,
        last_name: lastName,
        email: user.email,
        role: user.role,
        farmer: user.farmer || null,
        buyer: user.buyer || null,
      }
    });
  } catch (err) {
    res.status(500).json({ error: MSG_LOGIN_FAILED, details: err.message });
  }
};

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL,
  passReqToCallback: true, 
},
async (req, accessToken, refreshToken, profile, done) => {
  try {
    const existingOAuth = await findOAuthByProviderAndProviderUserId('google', profile.id);
    // Check if this is a registration flow (has role parameter)
    const isRegistrationFlow = req.query.state?.includes('register');
    
    if (existingOAuth) {
      const user = await prisma.user.findUnique({ 
        where: { user_id: existingOAuth.user_id },
        include: { farmer: true, buyer: true }
      });
      // If user exists and this is a registration attempt, flag it
      if (isRegistrationFlow) {
        return done(null, { user, isNew: false, alreadyExists: true });
      }
      // For login flow, allow existing user to sign in
      return done(null, { user, isNew: false, alreadyExists: false });
    } else {
      // New user - only allow creation if registration flow with valid role
      let intendedRole = 'BUYER';
      if (isRegistrationFlow) {
        intendedRole = req.query.state?.replace('register_', '') || 'BUYER';
        // Validate intendedRole
        const validRoles = ['BUYER', 'FARMER'];
        if (!validRoles.includes(intendedRole)) {
          return done(new Error('Invalid registration role'));
        }
        const newUser = await prisma.user.create({
          data: {
            email: profile.emails[0].value,
            password_hash: null, 
            role: intendedRole,
          },
        });
        await createOAuth('google', profile.id, newUser.user_id);
        return done(null, { 
          user: newUser, 
          isNew: true, 
          needsProfileCompletion: true,
          alreadyExists: false,
          googleProfile: {
            firstName: profile.name?.givenName || '',
            lastName: profile.name?.familyName || '',
          }
        });
      } else {
        return done(null, false, {
            message: 'No account found. Please register first.',
            });

      }
    }
  } catch (err) {
    return done(err);
  }
}));

export const completeOAuthProfile = async (req, res) => {
  try {
    const { user_id, role, first_name, last_name, phone, province, district, municipality } = req.body;

    if (!first_name || !last_name) return res.status(400).json({ error: MSG_NAME_REQUIRED });
    if (!phone) return res.status(400).json({ error: MSG_PHONE_REQUIRED });
    if (!/^\d{10}$/.test(phone)) return res.status(400).json({ error: MSG_PHONE_LENGTH });

    if (role === 'FARMER') {
      if (!province) return res.status(400).json({ error: MSG_MISSING_PROVINCE });
      if (!district) return res.status(400).json({ error: MSG_MISSING_DISTRICT });

      await prisma.farmer.create({
        data: {
          user_id,
          first_name,
          last_name,
          phone,
          province,
          district,
          municipality: municipality || '',
        },
      });
    } else {
      await prisma.buyer.create({
        data: {
          user_id,
          first_name,
          last_name,
          phone,
        },
      });
    }

    const user = await prisma.user.findUnique({ 
      where: { user_id },
      include: { farmer: true, buyer: true }
    });

    const token = jwt.sign(
      { userId: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Log profile completion
    const { ipAddress, userAgent } = getRequestMetadata(req);
    await logAuth(user_id, LogActions.PROFILE_UPDATE, ipAddress, userAgent, 'OAuth profile completed');

    res.status(200).json({ token, user, message: MSG_PROFILE_COMPLETED });
  } catch (err) {
    res.status(500).json({ error: MSG_FAILED_TO_COMPLETE_PROFILE, details: err.message });
  }
};

export const googleCallback = (req, res) => {
  passport.authenticate('google', { session: false }, (err, data,info) => {
        if (info && info.message === 'No account found. Please register first.') {
      return res.redirect(`${process.env.FRONTEND_URL}/login?oauthError=no_account`);
    }
    if (err) return res.status(500).json({ error: MSG_OAUTH_FAILED, details: err.message });
    if (!data) return res.status(401).json({ error: MSG_AUTHENTICATION_FAILED });

    const { user, isNew, needsProfileCompletion, googleProfile, alreadyExists } = data;

    // If account already exists during registration flow
    if (alreadyExists) {
      return res.redirect(`${process.env.FRONTEND_URL}/oauth-success?accountExists=true`);
    }

    if (isNew && needsProfileCompletion) {
      const params = new URLSearchParams({
        user_id: user.user_id,
        email: user.email,
        role: user.role,
        firstName: googleProfile?.firstName || '',
        lastName: googleProfile?.lastName || '',
        needsCompletion: 'true'
      });
      return res.redirect(`${process.env.FRONTEND_URL}/complete-profile?${params}`);
    }

    const token = jwt.sign(
      { userId: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Store token in cookie and redirect to OAuth success page
    res.cookie('token', token, { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    });
    
    // Redirect to OAuth success page with token
    res.redirect(`${process.env.FRONTEND_URL}/oauth-success?token=${token}`);
  })(req, res);
};

export const googleAuth = (role) => {
  return passport.authenticate('google', {
    scope: ['profile', 'email'],
    // If role is provided, it's registration. Otherwise, it's login.
    state: role ? `register_${role}` : 'login',
  });
};

export const getCurrentUser = async (req, res) => {
  try {
    console.log('getCurrentUser called');
    console.log('req.userId:', req.userId);
    console.log('req.user:', req.user);
    
    const userId = req.userId; // Set by authMiddleware

    if (!userId) {
      return res.status(401).json({ error: 'User ID not found in token' });
    }

    const user = await prisma.user.findUnique({
      where: { user_id: userId },
      include: { 
        farmer: true, 
        buyer: true 
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Format the response similar to login
    const firstName = user.role === 'FARMER' ? user.farmer?.first_name : user.buyer?.first_name;
    const lastName = user.role === 'FARMER' ? user.farmer?.last_name : user.buyer?.last_name;

    res.status(200).json({ 
      user: {
        id: user.user_id,
        first_name: firstName,
        last_name: lastName,
        email: user.email,
        role: user.role,
        farmer: user.farmer || null,
        buyer: user.buyer || null,
      }
    });
  } catch (err) {
    console.error('getCurrentUser error:', err);
    res.status(500).json({ error: 'Failed to fetch user', details: err.message });
  }
};

/**
 * Forgot Password - Send OTP to email
 * POST /api/auth/forgot-password
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
      return res.status(400).json({ error: MSG_INVALID_EMAIL_FORMAT });
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        farmer: true,
        buyer: true,
      },
    });

    // Don't reveal if user exists or not (security best practice)
    if (!user) {
      return res.status(200).json({ 
        message: 'If an account with that email exists, an OTP has been sent.' 
      });
    }

    // Check if user registered with OAuth (no password)
    if (!user.password_hash) {
      return res.status(400).json({ 
        error: 'This account is registered with Google. Please use Google Sign-In.' 
      });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // OTP expires in 10 minutes
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Delete any existing password reset records for this user
    await prisma.passwordReset.deleteMany({
      where: { user_id: user.user_id },
    });

    // Create new password reset record with OTP
    await prisma.passwordReset.create({
      data: {
        user_id: user.user_id,
        otp: otp,
        expires_at: expiresAt,
      },
    });

    // Get user's name
    const userName = user.farmer
      ? `${user.farmer.first_name} ${user.farmer.last_name}`
      : user.buyer
      ? `${user.buyer.first_name} ${user.buyer.last_name}`
      : 'User';

    // Send OTP email
    await sendPasswordResetEmail(user.email, otp, userName);

    return res.status(200).json({
      message: 'If an account with that email exists, an OTP has been sent.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({
      error: 'Failed to process password reset request',
      details: error.message,
    });
  }
};

/**
 * Verify OTP
 * POST /api/auth/verify-otp
 */
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
      return res.status(400).json({ error: MSG_INVALID_EMAIL_FORMAT });
    }

    if (!otp || otp.length !== 6) {
      return res.status(400).json({ error: 'OTP must be 6 digits' });
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // Find OTP record
    const otpRecord = await prisma.passwordReset.findFirst({
      where: {
        user_id: user.user_id,
        otp: otp,
        used: false,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    if (!otpRecord) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // Check if OTP has expired
    if (otpRecord.expires_at < new Date()) {
      await prisma.passwordReset.delete({ where: { reset_id: otpRecord.reset_id } });
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    // Mark OTP as verified
    await prisma.passwordReset.update({
      where: { reset_id: otpRecord.reset_id },
      data: { verified: true },
    });

    return res.status(200).json({
      message: 'OTP verified successfully. You can now reset your password.',
      resetId: otpRecord.reset_id,
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return res.status(500).json({
      error: 'Failed to verify OTP',
      details: error.message,
    });
  }
};

/**
 * Reset Password - Reset password using verified OTP
 * POST /api/auth/reset-password
 */
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
      return res.status(400).json({ error: MSG_INVALID_EMAIL_FORMAT });
    }

    if (!otp || otp.length !== 6) {
      return res.status(400).json({ error: 'OTP must be 6 digits' });
    }

    if (!newPassword) {
      return res.status(400).json({ error: MSG_PASSWORD_REQUIRED });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: MSG_PASSWORD_LENGTH });
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        farmer: true,
        buyer: true,
      },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    // Find verified OTP record
    const otpRecord = await prisma.passwordReset.findFirst({
      where: {
        user_id: user.user_id,
        otp: otp,
        verified: true,
        used: false,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    if (!otpRecord) {
      return res.status(400).json({ error: 'Invalid or unverified OTP. Please verify OTP first.' });
    }

    // Check if OTP has expired
    if (otpRecord.expires_at < new Date()) {
      await prisma.passwordReset.delete({ where: { reset_id: otpRecord.reset_id } });
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password
    await prisma.user.update({
      where: { user_id: user.user_id },
      data: { password_hash: hashedPassword },
    });

    // Mark OTP as used
    await prisma.passwordReset.update({
      where: { reset_id: otpRecord.reset_id },
      data: { used: true },
    });

    // Get user's name
    const userName = user.farmer
      ? `${user.farmer.first_name} ${user.farmer.last_name}`
      : user.buyer
      ? `${user.buyer.first_name} ${user.buyer.last_name}`
      : 'User';

    // Send confirmation email
    await sendPasswordResetConfirmation(user.email, userName);

    return res.status(200).json({
      message: 'Password has been reset successfully. You can now login with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({
      error: 'Failed to reset password',
      details: error.message,
    });
  }
};

/**
 * Update Profile
 * PUT /api/auth/profile
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { first_name, last_name, phone, address, city } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user to determine role
    const user = await prisma.user.findUnique({
      where: { user_id: userId },
      include: { farmer: true, buyer: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Handle profile image upload if file exists
    let profile_image = null;
    if (req.file) {
      // Convert buffer to base64 for Cloudinary upload
      const base64File = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      
      const result = await cloudinary.uploader.upload(base64File, {
        folder: 'kheti/profiles',
        transformation: [
          { width: 400, height: 400, crop: 'fill', gravity: 'face' },
          { quality: 'auto' },
        ],
      });
      profile_image = result.secure_url;
    }

    // Prepare update data
    const updateData = {
      first_name,
      last_name,
      phone,
      address,
      city,
    };

    // Only add profile_image if it was uploaded
    if (profile_image) {
      updateData.profile_image = profile_image;
    }

    // Update based on role
    if (user.role === 'FARMER' && user.farmer) {
      await prisma.farmer.update({
        where: { farmer_id: user.farmer.farmer_id },
        data: updateData,
      });
    } else if (user.role === 'BUYER' && user.buyer) {
      await prisma.buyer.update({
        where: { buyer_id: user.buyer.buyer_id },
        data: updateData,
      });
    }

    // Get updated user
    const updatedUser = await prisma.user.findUnique({
      where: { user_id: userId },
      include: { farmer: true, buyer: true },
    });

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.user_id,
        email: updatedUser.email,
        role: updatedUser.role,
        first_name: updatedUser.role === 'FARMER' ? updatedUser.farmer?.first_name : updatedUser.buyer?.first_name,
        last_name: updatedUser.role === 'FARMER' ? updatedUser.farmer?.last_name : updatedUser.buyer?.last_name,
        farmer: updatedUser.farmer || null,
        buyer: updatedUser.buyer || null,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({
      error: 'Failed to update profile',
      details: error.message,
    });
  }
};

/**
 * Change Password
 * PUT /api/auth/change-password
 */
export const changePassword = async (req, res) => {
  try {
    const userId = req.userId;
    const { currentPassword, newPassword } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: MSG_PASSWORD_LENGTH });
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if user has password (not OAuth)
    if (!user.password_hash) {
      return res.status(400).json({
        error: 'Cannot change password for OAuth accounts',
      });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await prisma.user.update({
      where: { user_id: userId },
      data: { password_hash: hashedPassword },
    });

    return res.status(200).json({
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({
      error: 'Failed to change password',
      details: error.message,
    });
  }
};

export const logout = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Log the logout action
    const metadata = getRequestMetadata(req);
    await logAuth(
      userId,
      LogActions.USER_LOGOUT,
      metadata.ipAddress,
      metadata.userAgent,
      'User logged out successfully'
    );

    return res.status(200).json({
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({
      error: 'Failed to logout',
      details: error.message,
    });
  }
};
