import User from '../models/User';
import { ApiError } from '../utils/apiError';
import { UpdateProfileData, IUser } from '../types';

/**
 * Get user profile by ID
 */
export const getProfile = async (userId: string): Promise<IUser> => {
  const user = await User.findById(userId).select('-password');
  
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  return user;
};

/**
 * Update user profile
 */
export const updateProfile = async (userId: string, updateData: UpdateProfileData): Promise<IUser> => {
  const {
    name,
    address,
    phone,
    linkedin,
    github,
    workHistory,
    educationHistory,
    certifications,
  } = updateData;

  const updateFields: any = {};

  if (name !== undefined) updateFields.name = name;
  if (address !== undefined) updateFields.address = address;
  if (phone !== undefined) updateFields.phone = phone;
  if (linkedin !== undefined) updateFields.linkedin = linkedin;
  if (github !== undefined) updateFields.github = github;
  if (workHistory !== undefined) updateFields.workHistory = workHistory;
  if (educationHistory !== undefined) updateFields.educationHistory = educationHistory;
  if (certifications !== undefined) updateFields.certifications = certifications;

  // Mark profile as completed if essential fields are present
  if (name && address && (workHistory?.length || educationHistory?.length)) {
    updateFields.profileCompleted = true;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  return user;
};

