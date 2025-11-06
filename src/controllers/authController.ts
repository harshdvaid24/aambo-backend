import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import User from '../models/User';
import admin from '../config/firebase';

export const verifyOtp = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { idToken, firstName, lastName, surname } = req.body;

    if (!idToken) {
      res.status(400).json({
        success: false,
        error: 'ID token is required',
      });
      return;
    }

    // Development bypass
    if (process.env.NODE_ENV === 'development' && idToken === 'dev-token') {
      const devUser = await User.findOneAndUpdate(
        { phoneNumber: '+919999999999' },
        {
          firebaseUid: 'dev-user-id',
          phoneNumber: '+919999999999',
          firstName: firstName || 'Dev',
          lastName: lastName || 'User',
          surname: surname || 'Test',
        },
        { upsert: true, new: true }
      );

      res.json({
        success: true,
        data: {
          user: {
            userId: devUser._id,
            firebaseUid: devUser.firebaseUid,
            firstName: devUser.firstName,
            lastName: devUser.lastName,
            surname: devUser.surname,
            phoneNumber: devUser.phoneNumber,
          },
          token: 'dev-token',
        },
      });
      return;
    }

    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid, phone_number } = decodedToken;

    if (!phone_number) {
      res.status(400).json({
        success: false,
        error: 'Phone number not found in token',
      });
      return;
    }

    // Find or create user
    let user = await User.findOne({ firebaseUid: uid });

    if (!user) {
      if (!firstName || !lastName || !surname) {
        res.status(400).json({
          success: false,
          error: 'firstName, lastName, and surname are required for new users',
        });
        return;
      }

      user = await User.create({
        firebaseUid: uid,
        phoneNumber: phone_number,
        firstName,
        lastName,
        surname,
      });
    } else {
      // Update existing user if needed
      if (firstName) user.firstName = firstName;
      if (lastName) user.lastName = lastName;
      if (surname) user.surname = surname;
      await user.save();
    }

    res.json({
      success: true,
      data: {
        user: {
          userId: user._id,
          firebaseUid: user.firebaseUid,
          firstName: user.firstName,
          lastName: user.lastName,
          surname: user.surname,
          phoneNumber: user.phoneNumber,
          email: user.email,
        },
        token: idToken,
      },
    });
  } catch (error: any) {
    console.error('Auth error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed',
      details: error.message,
    });
  }
};
