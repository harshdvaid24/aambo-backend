import { Request, Response, NextFunction } from 'express';
import admin from '../config/firebase';

export interface AuthRequest extends Request {
  user?: {
    uid: string;
    phoneNumber?: string;
    email?: string;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'No token provided. Please include Authorization: Bearer <token>',
      });
      return;
    }

    const token = authHeader.split('Bearer ')[1];

    // Development bypass for testing without Firebase
    if (process.env.NODE_ENV === 'development' && token === 'dev-token') {
      req.user = {
        uid: 'dev-user-id',
        phoneNumber: '+919999999999',
        email: 'dev@example.com',
      };
      next();
      return;
    }

    // Verify Firebase ID token
    try {
      const decodedToken = await admin.auth().verifyIdToken(token);
      req.user = {
        uid: decodedToken.uid,
        phoneNumber: decodedToken.phone_number,
        email: decodedToken.email,
      };
      next();
    } catch (firebaseError) {
      res.status(401).json({
        success: false,
        error: 'Invalid or expired token',
      });
    }
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Authentication failed',
    });
  }
};

// Optional: Simpler auth for public endpoints
export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split('Bearer ')[1];
      
      if (token === 'dev-token' && process.env.NODE_ENV === 'development') {
        req.user = { uid: 'dev-user-id', phoneNumber: '+919999999999' };
      } else {
        try {
          const decodedToken = await admin.auth().verifyIdToken(token);
          req.user = {
            uid: decodedToken.uid,
            phoneNumber: decodedToken.phone_number,
            email: decodedToken.email,
          };
        } catch (e) {
          // Token invalid, continue without user
        }
      }
    }
    next();
  } catch (error) {
    next();
  }
};
