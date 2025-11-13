import { Document } from 'mongoose';
import { Request } from 'express';
import { Session } from 'express-session';

export interface IWorkHistory {
  company: string;
  position: string;
  location?: string;
  startDate: Date;
  endDate?: Date | null;
}

export interface IEducationHistory {
  institution: string;
  degree: string;
  field?: string;
  location?: string;
  startDate: Date;
  endDate?: Date | null;
}

export interface ICertification {
  name: string;
  date?: Date | null;
}

export interface IUser extends Document {
  email: string;
  password: string;
  name?: string;
  address?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  workHistory?: IWorkHistory[];
  educationHistory?: IEducationHistory[];
  certifications?: ICertification[];
  profileCompleted: boolean;
  comparePassword(candidatePassword: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResult {
  token: string;
  user: {
    id: string;
    email: string;
    profileCompleted: boolean;
  };
}

export interface UserData {
  email: string;
  password: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface UpdateProfileData {
  name?: string;
  address?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  workHistory?: IWorkHistory[];
  educationHistory?: IEducationHistory[];
  certifications?: ICertification[];
}

export interface ResumePDFResult {
  pdfBuffer: Buffer;
  tempDir: string;
  latex?: string;
}

export interface ChatRefinementResult {
  polishedChat: string;
  issues: string[];
  tips: string[];
  matchScore: number;
}

export interface SessionData {
  userId?: string;
  email?: string;
  destroy?: (callback: (err?: Error) => void) => void;
}

export interface CustomRequest extends Omit<Request, 'session'> {
  user?: IUser;
  session?: Session & Partial<SessionData>;
}

