import { sendContactMessage } from '../services/emailService.js';

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const sendContactFormMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    await sendContactMessage({ name, email, subject, message });

    return res.status(200).json({ message: 'Message sent successfully.' });
  } catch (error) {
    console.error('Failed to send contact message:', error);
    return res.status(500).json({ error: 'Failed to send message.' });
  }
};

export default {
  sendContactFormMessage,
};
