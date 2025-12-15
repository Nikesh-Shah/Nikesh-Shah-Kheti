import prisma from '../config/prismaClient.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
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
  MSG_PHONE_LENGTH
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
      return res.status(400).json({error:MSG_INVALID_CREDENTIALS});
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
    res.status(200).json({token,
      user:{id:user.user_id,
        first_name:user.first_name,
        last_name:user.last_name,
        email:user.email,
        role:user.role}});
  } catch (err) {
    res.status(500).json({ error: MSG_LOGIN_FAILED, details: err.message });
  }

}

