import dotenv from 'dotenv';
import { Prisma, PrismaClient } from '../generated/prisma/client.js'
import {PrismaPg} from '@prisma/adapter-pg';

dotenv.config();

const pool = new PrismaPg({ connectionString: process.env.DATABASE_URL})
const prisma = new PrismaClient({ adapter: pool })
export default prisma;

