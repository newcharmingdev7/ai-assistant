import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser, IWorkHistory, IEducationHistory, ICertification } from '../types';

const workHistorySchema = new Schema<IWorkHistory>({
  company: {
    type: String,
    required: true,
  },
  position: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    default: '',
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    default: null,
  },
});

const educationHistorySchema = new Schema<IEducationHistory>({
  institution: {
    type: String,
    required: true,
  },
  degree: {
    type: String,
    required: true,
  },
  field: {
    type: String,
    default: '',
  },
  location: {
    type: String,
    default: '',
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    default: null,
  },
});

const certificationSchema = new Schema<ICertification>({
  name: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    default: null,
  },
});

interface IUserDocument extends IUser, Document {}

const userSchema = new Schema<IUserDocument>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  name: {
    type: String,
    default: '',
  },
  address: {
    type: String,
    default: '',
  },
  phone: {
    type: String,
    default: '',
  },
  linkedin: {
    type: String,
    default: '',
  },
  github: {
    type: String,
    default: '',
  },
  workHistory: [workHistorySchema],
  educationHistory: [educationHistorySchema],
  certifications: [certificationSchema],
  profileCompleted: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Extend IUserDocument with methods
interface IUserDocumentWithMethods extends IUserDocument {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export default mongoose.model<IUserDocumentWithMethods>('User', userSchema);

