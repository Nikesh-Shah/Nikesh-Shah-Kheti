import prisma from '../config/prismaClient.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { findOAuthByProviderAndProviderUserId, createOAuth } from '../services/userService.js';
import { sendPasswordResetEmail, sendPasswordResetConfirmation } from '../services/emailService.js';
import { logAuth, LogActions, getRequestMetadata } from '../services/loggingService.js';
import { notifyAdminsVendorRegistered } from '../services/notificationService.js';
import cloudinary from '../config/cloudinary.js';
import dotenv from 'dotenv';
import { Prisma, UserRole } from '../generated/prisma/index.js';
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

const SELLER_ROLES = ['FARMER', 'VENDOR'];

const getSupportedUserRoles = () => Object.values(Prisma?.UserRole || UserRole || {});

const isRoleSupportedByClient = (role) => getSupportedUserRoles().includes(role);

const buildRoleSyncError = (role) => ({
  error: 'Server schema is outdated',
  details: `Role "${role}" is not available in Prisma client. Run "npx prisma migrate dev" and "npx prisma generate", then restart backend.`,
});

const mapVendorAsFarmer = (vendor) => {
  if (!vendor) return null;
  return {
    farmer_id: vendor.vendor_id,
    user_id: vendor.user_id,
    first_name: vendor.first_name,
    last_name: vendor.last_name,
    phone: vendor.phone,
    province: vendor.province,
    district: vendor.district,
    municipality: vendor.municipality,
    profile_image: vendor.profile_image || null,
    is_verified: vendor.is_verified,
    pan_image: vendor.pan_image || null,
    license_image: vendor.license_image || null,
  };
};

const getNameFromUser = (user) => {
  if (user.role === 'FARMER') {
    return {
      firstName: user.farmer?.first_name || null,
      lastName: user.farmer?.last_name || null,
    };
  }
  if (user.role === 'VENDOR') {
    return {
      firstName: user.vendor?.first_name || null,
      lastName: user.vendor?.last_name || null,
    };
  }
  return {
    firstName: user.buyer?.first_name || null,
    lastName: user.buyer?.last_name || null,
  };
};

const buildAuthUserPayload = (user) => {
  const { firstName, lastName } = getNameFromUser(user);
  return {
    id: user.user_id,
    first_name: firstName,
    last_name: lastName,
    email: user.email,
    role: user.role,
    farmer: user.role === 'VENDOR' ? mapVendorAsFarmer(user.vendor) : user.farmer || null,
    vendor: user.vendor || null,
    buyer: user.buyer || null,
  };
};

export const register = async (req, res) => {
  try {
    const {
      email,
      password,
      role: requestedRole,
      first_name,
      last_name,
      phone,
      province,
      district,
      municipality,
      pan_image,
      license_image,
    } = req.body;

    const role = requestedRole || 'BUYER';

    if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) return res.status(400).json({ error: MSG_INVALID_EMAIL_FORMAT });
    if (!password) return res.status(400).json({ error: MSG_PASSWORD_REQUIRED });
    if (password.length < 6) return res.status(400).json({ error: MSG_PASSWORD_LENGTH });
    if (!first_name || !last_name) return res.status(400).json({ error: MSG_NAME_REQUIRED });
    if (!phone) return res.status(400).json({ error: MSG_PHONE_REQUIRED });
    if (!/^\d{10}$/.test(phone)) return res.status(400).json({ error: MSG_PHONE_LENGTH });

    if (!['BUYER', 'FARMER', 'VENDOR'].includes(role)) {
      return res.status(400).json({ error: MSG_SIGNUP_FAILED });
    }
    if (role === 'ADMIN') return res.status(400).json({ error: MSG_SIGNUP_FAILED });
    if (!isRoleSupportedByClient(role)) {
      return res.status(500).json(buildRoleSyncError(role));
    }

    if (SELLER_ROLES.includes(role)) {
      if (!province) return res.status(400).json({ error: MSG_MISSING_PROVINCE });
      if (!district) return res.status(400).json({ error: MSG_MISSING_DISTRICT });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: MSG_EMAIL_EXISTS });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        password_hash: hashedPassword,
        role,
      },
    });

    if (role === 'BUYER') {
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

    if (role === 'VENDOR') {
      await prisma.vendor.create({
        data: {
          user_id: user.user_id,
          first_name,
          last_name,
          phone,
          province,
          district,
          municipality: municipality || '',
          pan_image: pan_image || null,
          license_image: license_image || null,
          is_verified: false,
        },
      });

      await notifyAdminsVendorRegistered({
        user_id: user.user_id,
        first_name,
        last_name,
        email,
      });
    }

    const fullUser = await prisma.user.findUnique({
      where: { user_id: user.user_id },
      include: { farmer: true, vendor: true, buyer: true },
    });

    const token = jwt.sign(
      { userId: fullUser.user_id, role: fullUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const { ipAddress, userAgent } = getRequestMetadata(req);
    await logAuth(user.user_id, LogActions.USER_REGISTER, ipAddress, userAgent, `New ${role} registered`);

    res.status(201).json({
      message: MSG_USER_CREATED,
      token,
      user: buildAuthUserPayload(fullUser),
    });
  } catch (err) {
    if (err?.message?.includes('Invalid value for argument `role`')) {
      return res.status(500).json(buildRoleSyncError(req.body?.role || 'UNKNOWN'));
    }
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
        vendor: true,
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
      user: buildAuthUserPayload(user),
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
    const isRegistrationFlow = req.query.state?.includes('register');
    
    if (existingOAuth) {
      const user = await prisma.user.findUnique({ 
        where: { user_id: existingOAuth.user_id },
        include: { farmer: true, vendor: true, buyer: true }
      });
      if (isRegistrationFlow) {
        return done(null, { user, isNew: false, alreadyExists: true });
      }
      return done(null, { user, isNew: false, alreadyExists: false });
    } else {
      let intendedRole = 'BUYER';
      if (isRegistrationFlow) {
        intendedRole = req.query.state?.replace('register_', '') || 'BUYER';
        const validRoles = ['BUYER', 'FARMER', 'VENDOR'];
        if (!validRoles.includes(intendedRole)) {
          return done(new Error('Invalid registration role'));
        }
        if (!isRoleSupportedByClient(intendedRole)) {
          return done(new Error(buildRoleSyncError(intendedRole).details));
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
    const { user_id, role, first_name, last_name, phone, province, district, municipality, pan_image, license_image } = req.body;

    if (!isRoleSupportedByClient(role)) {
      return res.status(500).json(buildRoleSyncError(role || 'UNKNOWN'));
    }

    if (!first_name || !last_name) return res.status(400).json({ error: MSG_NAME_REQUIRED });
    if (!phone) return res.status(400).json({ error: MSG_PHONE_REQUIRED });
    if (!/^\d{10}$/.test(phone)) return res.status(400).json({ error: MSG_PHONE_LENGTH });

    if (SELLER_ROLES.includes(role)) {
      if (!province) return res.status(400).json({ error: MSG_MISSING_PROVINCE });
      if (!district) return res.status(400).json({ error: MSG_MISSING_DISTRICT });
    }

    if (role === 'FARMER') {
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
    } else if (role === 'VENDOR') {
      await prisma.vendor.create({
        data: {
          user_id,
          first_name,
          last_name,
          phone,
          province,
          district,
          municipality: municipality || '',
          pan_image: pan_image || null,
          license_image: license_image || null,
          is_verified: false,
        },
      });

      const vendorUser = await prisma.user.findUnique({
        where: { user_id },
        select: { user_id: true, email: true },
      });

      await notifyAdminsVendorRegistered({
        user_id,
        first_name,
        last_name,
        email: vendorUser?.email,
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
      include: { farmer: true, vendor: true, buyer: true }
    });

    const token = jwt.sign(
      { userId: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const { ipAddress, userAgent } = getRequestMetadata(req);
    await logAuth(user_id, LogActions.PROFILE_UPDATE, ipAddress, userAgent, 'OAuth profile completed');

    res.status(200).json({ token, user: buildAuthUserPayload(user), message: MSG_PROFILE_COMPLETED });
  } catch (err) {
    if (err?.message?.includes('Invalid value for argument `role`')) {
      return res.status(500).json(buildRoleSyncError(req.body?.role || 'UNKNOWN'));
    }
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

    res.cookie('token', token, { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000 
    });
    
    res.redirect(`${process.env.FRONTEND_URL}/oauth-success?token=${token}`);
  })(req, res);
};

export const googleAuth = (role) => {
  return passport.authenticate('google', {
    scope: ['profile', 'email'],
    state: role ? `register_${role}` : 'login',
  });
};

export const getCurrentUser = async (req, res) => {
  try {
    console.log('getCurrentUser called');
    console.log('req.userId:', req.userId);
    console.log('req.user:', req.user);
    
    const userId = req.userId; 

    if (!userId) {
      return res.status(401).json({ error: 'User ID not found in token' });
    }

    const user = await prisma.user.findUnique({
      where: { user_id: userId },
      include: { 
        farmer: true, 
        vendor: true,
        buyer: true 
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ 
      user: buildAuthUserPayload(user),
    });
  } catch (err) {
    console.error('getCurrentUser error:', err);
    res.status(500).json({ error: 'Failed to fetch user', details: err.message });
  }
};


export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
      return res.status(400).json({ error: MSG_INVALID_EMAIL_FORMAT });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        farmer: true,
        vendor: true,
        buyer: true,
      },
    });

    if (!user) {
      return res.status(200).json({ 
        message: 'If an account with that email exists, an OTP has been sent.' 
      });
    }

    if (!user.password_hash) {
      return res.status(400).json({ 
        error: 'This account is registered with Google. Please use Google Sign-In.' 
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.passwordReset.deleteMany({
      where: { user_id: user.user_id },
    });

    await prisma.passwordReset.create({
      data: {
        user_id: user.user_id,
        otp: otp,
        expires_at: expiresAt,
      },
    });

    const userName = user.farmer
      ? `${user.farmer.first_name} ${user.farmer.last_name}`
      : user.vendor
      ? `${user.vendor.first_name} ${user.vendor.last_name}`
      : user.buyer
      ? `${user.buyer.first_name} ${user.buyer.last_name}`
      : 'User';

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


export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
      return res.status(400).json({ error: MSG_INVALID_EMAIL_FORMAT });
    }

    if (!otp || otp.length !== 6) {
      return res.status(400).json({ error: 'OTP must be 6 digits' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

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

    if (otpRecord.expires_at < new Date()) {
      await prisma.passwordReset.delete({ where: { reset_id: otpRecord.reset_id } });
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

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

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        farmer: true,
        vendor: true,
        buyer: true,
      },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid request' });
    }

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

    if (otpRecord.expires_at < new Date()) {
      await prisma.passwordReset.delete({ where: { reset_id: otpRecord.reset_id } });
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { user_id: user.user_id },
      data: { password_hash: hashedPassword },
    });

    await prisma.passwordReset.update({
      where: { reset_id: otpRecord.reset_id },
      data: { used: true },
    });

    const userName = user.farmer
      ? `${user.farmer.first_name} ${user.farmer.last_name}`
      : user.vendor
      ? `${user.vendor.first_name} ${user.vendor.last_name}`
      : user.buyer
      ? `${user.buyer.first_name} ${user.buyer.last_name}`
      : 'User';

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

export const updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { first_name, last_name, phone, address, city, province, district, municipality, pan_image, license_image } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await prisma.user.findUnique({
      where: { user_id: userId },
      include: { farmer: true, vendor: true, buyer: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    let profile_image = null;
    if (req.file) {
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

    const sellerData = {
      first_name,
      last_name,
      phone,
      province,
      district,
      municipality,
    };

    const buyerData = {
      first_name,
      last_name,
      phone,
      address,
      city,
    };

    if (profile_image) {
      sellerData.profile_image = profile_image;
      buyerData.profile_image = profile_image;
    }

    if (user.role === 'FARMER' && user.farmer) {
      await prisma.farmer.update({
        where: { farmer_id: user.farmer.farmer_id },
        data: sellerData,
      });
    } else if (user.role === 'VENDOR' && user.vendor) {
      await prisma.vendor.update({
        where: { vendor_id: user.vendor.vendor_id },
        data: {
          ...sellerData,
          pan_image: pan_image || user.vendor.pan_image,
          license_image: license_image || user.vendor.license_image,
        },
      });
    } else if (user.role === 'BUYER' && user.buyer) {
      await prisma.buyer.update({
        where: { buyer_id: user.buyer.buyer_id },
        data: buyerData,
      });
    }

    const updatedUser = await prisma.user.findUnique({
      where: { user_id: userId },
      include: { farmer: true, vendor: true, buyer: true },
    });

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: buildAuthUserPayload(updatedUser),
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({
      error: 'Failed to update profile',
      details: error.message,
    });
  }
};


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

    const user = await prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.password_hash) {
      return res.status(400).json({
        error: 'Cannot change password for OAuth accounts',
      });
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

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
