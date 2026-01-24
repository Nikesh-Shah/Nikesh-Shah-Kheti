import prisma from '../config/prismaClient.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { findOAuthByProviderAndProviderUserId, createOAuth } from '../services/userService.js';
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

    res.status(201).json({ message: MSG_USER_CREATED, user: { id: user.user_id, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: MSG_SIGNUP_FAILED, details: err.message });
  }
};

export const login = async (req,res)=>{
  try{
    const {email,password}=req.body;
    const user = await prisma.user.findUnique({where:{email}});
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
    res.status(200)
    .cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, 
    })
    .json({token,
      user:{id:user.user_id,
        first_name:user.first_name,
        last_name:user.last_name,
        email:user.email,
        role:user.role}});
  } catch (err) {
    res.status(500).json({ error: MSG_LOGIN_FAILED, details: err.message });
  }

}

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
      },
      select: {
        user_id: true,
        email: true,
        role: true,
        created_at: true,
        updated_at: true,
        farmer: true,
        buyer: true,
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ user });
  } catch (err) {
    console.error('getCurrentUser error:', err);
    res.status(500).json({ error: 'Failed to fetch user', details: err.message });
  }
};