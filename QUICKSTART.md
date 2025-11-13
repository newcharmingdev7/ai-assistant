# Quick Start Guide

Follow these steps to get the application running:

## Step 1: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file (copy from example)
cp env.example .env

# Edit .env and add your configuration:
# - MONGODB_URI (default: mongodb://localhost:27017/ai-assistant)
# - JWT_SECRET (generate a random string)
# - SESSION_SECRET (generate a random string)
# - OPENAI_API_KEY (your OpenAI API key)

# Make sure MongoDB is running
# Then start the backend
npm run dev
```

Backend will run on: `http://localhost:5000`

## Step 2: Frontend Setup

```bash
# Open a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local

# Start the frontend
npm run dev
```

Frontend will run on: `http://localhost:3000`

## Step 3: Access the Application

1. Open your browser: `http://localhost:3000`
2. Sign up for a new account
3. Complete your profile
4. Start generating resumes!

## Troubleshooting

### Backend won't start
- Check if MongoDB is running
- Verify `.env` file exists and has all required variables
- Check port 5000 is not in use

### Frontend won't connect to backend
- Verify backend is running on port 5000
- Check `.env.local` has correct API URL
- Check browser console for CORS errors

### Resume generation fails
- Ensure OpenAI API key is valid
- Check if LaTeX (pdflatex) is installed
- Verify user profile is complete

## Next Steps

- Complete your profile with all information
- Test resume generation with a sample job description
- Explore the dashboard features

For detailed documentation, see:
- `backend/README.md` - Backend documentation
- `frontend/README.md` - Frontend documentation
- `README.md` - Project overview

