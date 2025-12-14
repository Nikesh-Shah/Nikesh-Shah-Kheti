import prisma from '../config/prismaClient.js';
import bcrypt from 'bcrypt';
import {
  MSG_USER_CREATED,
  MSG_EMAIL_EXISTS,
  MSG_SIGNUP_FAILED,
  MSG_MISSING_FARMER_DETAILS
} from '../constants/message.constants.js';

export const register = async (req, res) => {
  const {
    first_name,
    last_name,
    email,
    password,
    role,
    phone,
    // other fields
  } = req.body;

  // Only extract farmer fields if role is FARMER
  let province, district, municipality;
  if (role === 'FARMER') {
    province = req.body.province;
    district = req.body.district;
    municipality = req.body.municipality;
    if (!province || !district || !municipality) {
      return res.status(400).json({ error: MSG_MISSING_FARMER_DETAILS });
    }
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ error: MSG_EMAIL_EXISTS });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        first_name,
        last_name,
        email,
        password_hash: hashedPassword,
        role,
        phone,
      },
    });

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

