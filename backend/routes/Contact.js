import express from 'express';
import { sendContactFormMessage } from '../controller/Contact.js';

const router = express.Router();

router.post('/', sendContactFormMessage);

export default router;
