import jwt from 'jsonwebtoken';
import { MSG_UNAUTHORIZED, MSG_FORBIDDEN } from '../constants/message.constants.js';

export const authenticate=(req,res,next)=>{
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: MSG_UNAUTHORIZED });
    }
    const token = authHeader.split(' ')[1];
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        req.userId = decoded.userId; // Add userId for easier access
        next();
    } catch (err) {
        return res.status(401).json({ error: MSG_UNAUTHORIZED });
    }
}
export const authorize = (roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ error: MSG_FORBIDDEN });
  }
  next();
};