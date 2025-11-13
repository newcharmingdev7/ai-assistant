import jwt from 'jsonwebtoken';
import User from '../models/User';
import { ApiError } from '../utils/apiError';
import { UserData, Credentials, AuthResult, CustomRequest } from '../types';

// Generate JWT Token
const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw ApiError.internal('JWT_SECRET is not configured');
  }
  return jwt.sign({ userId }, secret, { expiresIn: '7d' });
};

/**
 * Sign up a new user
 */
export const signup = async (userData: UserData): Promise<AuthResult> => {
  const { email, password } = userData;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict('User already exists with this email');
  }

  // Create new user
  const user = new User({
    email,
    password,
  });

  await user.save();

  // Generate token
  const token = generateToken(user._id.toString());

  return {
    token,
    user: {
      id: user._id.toString(),
      email: user.email,
      profileCompleted: user.profileCompleted,
    },
  };
};

/**
 * Login a user
 */
export const login = async (credentials: Credentials): Promise<AuthResult> => {
  const { email, password } = credentials;

  // Find user
  const user = await User.findOne({ email });
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Check password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Generate token
  const token = generateToken(user._id.toString());

  return {
    token,
    user: {
      id: user._id.toString(),
      email: user.email,
      profileCompleted: user.profileCompleted,
    },
  };
};

/**
 * Set session for user
 */
export const setSession = (req: CustomRequest, userId: string, email: string): void => {
  if (req.session) {
    (req.session as any).userId = userId;
    (req.session as any).email = email;
  }
};

/**
 * Destroy user session
 */
export const logout = (req: CustomRequest): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (req.session && req.session.destroy) {
      req.session.destroy((err?: Error) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    } else {
      resolve();
    }
  });
};

