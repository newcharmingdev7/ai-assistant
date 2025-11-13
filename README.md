# AI Assistant - Job Application Helper

A full-stack application for job application assistance with AI-powered resume generation, built with **Next.js**, **Express.js**, **TypeScript**, and **Material-UI**.

## 🚀 Features

- **User Authentication** - Secure signup/login with JWT and session-based auth
- **Profile Management** - Complete user profiles with work history, education, and skills
- **InzoBiddy** - AI-powered resume generation tailored to job descriptions
- **InzoChaty** - Coming soon
- **Clean UI** - Modern, responsive interface built with Material-UI

## 📁 Project Structure

```
AI-assistant/
├── backend/          # Express.js backend API
│   ├── src/
│   │   ├── models/   # MongoDB models
│   │   ├── routes/   # API routes
│   │   ├── services/ # Business logic
│   │   ├── middleware/# Auth & error handling
│   │   ├── utils/    # Utilities
│   │   └── types/    # TypeScript types
│   └── package.json
│
└── frontend/         # Next.js frontend
    ├── app/          # Next.js App Router pages
    ├── components/   # Reusable components
    ├── contexts/     # React contexts
    ├── lib/          # Utilities & config
    └── types/        # TypeScript types
```

## 🛠️ Tech Stack

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **MongoDB** - Database (Mongoose)
- **OpenAI API** - AI-powered resume generation
- **JWT & Sessions** - Authentication

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type safety
- **Material-UI (MUI)** - UI component library
- **React Context** - State management

## 🚦 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or remote)
- OpenAI API key
- LaTeX distribution (for PDF generation):
  - **Windows**: Install [MiKTeX](https://miktex.org/download) or [TeX Live](https://www.tug.org/texlive/)
  - **Linux**: `sudo apt-get install texlive-latex-base texlive-fonts-recommended`
  - **macOS**: `brew install --cask mactex` or `brew install basictex`

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `env.example`):
```bash
cp env.example .env
```

4. Update `.env` with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/ai-assistant
JWT_SECRET=your-secret-key-here
SESSION_SECRET=your-session-secret-here
OPENAI_API_KEY=your-openai-api-key-here
PORT=5000
FRONTEND_URL=http://localhost:3000
```

5. Start MongoDB (if running locally):
```bash
# Windows: Start MongoDB service
# Linux/macOS: sudo systemctl start mongod
```

6. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file:
```bash
cp .env.local.example .env.local
```

4. Update `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📝 Available Scripts

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Run production build
- `npm run type-check` - Check for TypeScript errors

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🎯 Usage

1. **Sign Up/Login**: Create an account or login with existing credentials
2. **Complete Profile**: Fill in your personal information, work history, education, and skills
3. **Generate Resume**: 
   - Go to "InzoBiddy"
   - Paste a job description
   - Click "Generate Resume"
   - Download your tailored PDF resume

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

### Resume
- `POST /api/resume/generate` - Generate tailored resume PDF

## 📦 Key Features

### Backend
- ✅ TypeScript throughout
- ✅ Clean architecture (routes, services, models)
- ✅ Standardized API responses
- ✅ Error handling middleware
- ✅ Async handler utilities
- ✅ JWT + Session authentication
- ✅ OpenAI integration
- ✅ LaTeX to PDF conversion

### Frontend
- ✅ Modern UI with Material-UI
- ✅ TypeScript type safety
- ✅ Authentication context
- ✅ Protected routes
- ✅ Responsive design
- ✅ Clean component structure
- ✅ API client with error handling

## 🏗️ Architecture

### Backend Architecture
- **Routes** - Handle HTTP requests/responses
- **Services** - Business logic and data processing
- **Models** - Database schemas and operations
- **Middleware** - Authentication, error handling
- **Utils** - Reusable utilities

### Frontend Architecture
- **App Router** - Next.js 16 routing
- **Components** - Reusable UI components
- **Contexts** - Global state management
- **Lib** - Utilities and configurations
- **Types** - TypeScript definitions

## 🔒 Security

- JWT token authentication
- Session-based authentication
- Password hashing with bcrypt
- CORS configuration
- Environment variables for secrets
- Input validation

## 📄 License

ISC

## 🤝 Contributing

This is a personal project. Feel free to fork and modify as needed.

## 📧 Support

For issues or questions, please check the documentation in each folder:
- Backend: `backend/README.md`
- Frontend: `frontend/README.md`

---

Built with ❤️ using Next.js, Express, TypeScript, and Material-UI

