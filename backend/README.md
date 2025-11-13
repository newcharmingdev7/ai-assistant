# AI Assistant Backend

Backend API for AI Assistant job application tool built with **Express.js**, **TypeScript**, and **MongoDB**.

## Features

- User authentication (JWT + Session-based)
- User profile management
- Resume generation with AI (OpenAI GPT-4)
- LaTeX to PDF conversion
- TypeScript for type safety and better developer experience

## Prerequisites

- Node.js (v16 or higher)
- TypeScript (v5.3+)
- MongoDB (local or remote)
- LaTeX distribution (for PDF generation):
  - **Windows**: Install [MiKTeX](https://miktex.org/download) or [TeX Live](https://www.tug.org/texlive/)
  - **Linux**: `sudo apt-get install texlive-latex-base texlive-fonts-recommended texlive-fonts-extra`
  - **macOS**: `brew install --cask mactex` or `brew install basictex`
- OpenAI API key

## Installation

1. Clone the repository and navigate to the backend directory:
```bash
cd AI-assistant
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
# Windows (PowerShell)
Copy-Item env.example .env

# Linux/macOS
cp env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-assistant
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
SESSION_SECRET=your-session-secret-key-change-this-in-production
OPENAI_API_KEY=your-openai-api-key-here
FRONTEND_URL=http://localhost:3000
```

   **Important:** Generate secure random strings for `JWT_SECRET` and `SESSION_SECRET` in production!

5. Install and Start MongoDB locally:
   - **Windows:** Download from [MongoDB website](https://www.mongodb.com/try/download/community) and install. Service starts automatically.
   - **macOS:** `brew install mongodb-community && brew services start mongodb-community`
   - **Linux:** `sudo apt-get install mongodb && sudo systemctl start mongod`

   Verify MongoDB is running:
   ```bash
   mongosh  # or 'mongo' for older versions
   ```

6. Start the development server:
```bash
npm run dev
```

For production build:
```bash
npm run build
npm start
```

You should see:
```
✅ MongoDB connected successfully to: mongodb://localhost:27017/ai-assistant
Server running on port 5000
```

For detailed setup instructions, see [SETUP.md](./SETUP.md)

## TypeScript

This project is built with TypeScript for type safety and better IDE support.

### Development
- `npm run dev` - Start development server with hot reload (ts-node)
- `npm run type-check` - Check for TypeScript errors without building

### Production
- `npm run build` - Compile TypeScript to JavaScript in `dist/` folder
- `npm start` - Run the compiled JavaScript from `dist/` folder

## API Response Format

All API responses follow a standardized format using the `ApiResponse` utility:

```javascript
{
  statusCode: number,    // HTTP status code
  success: boolean,      // true if statusCode < 400, false otherwise
  message: string,       // Response message
  data?: any            // Optional response data (only included if present)
}
```

**Example Success Response:**
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "id": "...",
    "email": "user@example.com",
    "name": "John Doe",
    ...
  }
}
```

**Example Error Response:**
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Validation failed",
  "data": {
    "errors": [...]
  }
}
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Register a new user
  - Body: `{ email, password }`
  - Returns: `{ token, user }`

- `POST /api/auth/login` - Login user
  - Body: `{ email, password }`
  - Returns: `{ token, user }`

- `POST /api/auth/logout` - Logout user
  - Returns: `{ message }`

### Profile

- `GET /api/profile` - Get user profile (requires authentication)
  - Headers: `Authorization: Bearer <token>`
  - Returns: User profile object

- `PUT /api/profile` - Update user profile (requires authentication)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ name, address, phone, linkedin, github, summary, technicalSkills, workHistory, educationHistory, certifications }`
  - Returns: Updated user profile

### Resume

- `POST /api/resume/generate` - Generate tailored resume (requires authentication)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ jobDescription: string }`
  - Returns: PDF file (application/pdf)

### Health Check

- `GET /api/health` - Server health check
  - Returns: `{ status: 'OK', message: 'Server is running' }`

## User Profile Structure

```javascript
{
  name: String,
  email: String,
  address: String,
  phone: String,
  linkedin: String,
  github: String,
  summary: String,
  technicalSkills: [String],
  workHistory: [{
    company: String,
    position: String,
    location: String,
    startDate: Date,
    endDate: Date (null for current),
    achievements: [String]
  }],
  educationHistory: [{
    institution: String,
    degree: String,
    field: String,
    location: String,
    startDate: Date,
    endDate: Date
  }],
  certifications: [{
    name: String,
    issuer: String,
    date: Date
  }]
}
```

## Resume Generation Flow

1. User submits job description
2. System fetches user profile data
3. User data, job description, and sample LaTeX template sent to OpenAI GPT-4
4. OpenAI generates tailored LaTeX resume code
5. LaTeX code compiled to PDF using pdflatex
6. PDF returned to frontend for download

## Project Structure

```
.
├── src/                   # TypeScript source files
│   ├── server.ts          # Main server file
│   ├── models/
│   │   └── User.ts       # User model/schema
│   ├── routes/
│   │   ├── auth.ts       # Authentication routes
│   │   ├── profile.ts    # Profile routes
│   │   └── resume.ts     # Resume generation routes
│   ├── services/
│   │   ├── authService.ts      # Authentication business logic
│   │   ├── profileService.ts   # Profile management logic
│   │   ├── resumeService.ts    # Resume generation logic (OpenAI integration)
│   │   └── latexService.ts     # LaTeX compilation utilities
│   ├── middleware/
│   │   ├── auth.ts             # Authentication middleware
│   │   └── errorHandler.ts     # Global error handling middleware
│   ├── utils/
│   │   ├── asyncHandler.ts     # Async handler wrapper for routes
│   │   ├── apiResponse.ts      # Standardized API response utility
│   │   ├── apiError.ts         # Custom API error class
│   │   └── latexTemplate.ts    # LaTeX template utilities
│   └── types/
│       └── index.ts            # TypeScript type definitions
├── dist/                  # Compiled JavaScript (generated)
├── tsconfig.json          # TypeScript configuration
├── nodemon.json          # Nodemon configuration
├── temp/                  # Temporary files (gitignored)
└── .env                   # Environment variables (not in repo)
```

## Notes

- Make sure MongoDB is running before starting the server
- LaTeX compilation requires `pdflatex` to be available in your system PATH
- OpenAI API key is required for resume generation
- Session storage uses MongoDB (sessions collection)
- JWT tokens expire after 7 days
- Sessions expire after 7 days

## Troubleshooting

### LaTeX compilation errors
- Ensure LaTeX distribution is installed and `pdflatex` is in PATH
- Check that all required LaTeX packages are installed
- Verify LaTeX code syntax is correct

### MongoDB connection errors
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- Verify network connectivity if using remote MongoDB

### OpenAI API errors
- Verify OPENAI_API_KEY is set correctly
- Check API key has sufficient credits
- Ensure API key has access to GPT-4 model

