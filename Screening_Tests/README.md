# Screening Tests Application

A React frontend and Node.js Express backend for mental wellness screening tests (PHQ-9 and GAD-7).

## 🚀 Quick Start

### Run Both Frontend and Backend Together
```bash
npm run dev
```

This will start:
- Frontend on `http://localhost:3000`
- Backend API on `http://localhost:5000`

### Individual Commands
```bash
# Run only frontend
npm run frontend

# Run only backend  
npm run backend

# Install all dependencies
npm run install-all
```

## 📁 Project Structure
```
SIH/
├── frontend/          # React application
├── backend/           # Express.js API
├── package.json       # Root package with dev scripts
└── README.md         # This file
```

## 🛠️ Development

The application includes:
- **Frontend**: React app with modern UI matching the design
- **Backend**: Express API with PHQ-9 and GAD-7 endpoints
- **Concurrently**: Runs both servers simultaneously

## 📊 API Endpoints

- `GET /api/phq9` - Get PHQ-9 questions
- `GET /api/gad7` - Get GAD-7 questions  
- `POST /api/phq9/score` - Submit PHQ-9 answers for scoring
- `POST /api/gad7/score` - Submit GAD-7 answers for scoring

## 🎯 Features

- Mental wellness screening interface
- PHQ-9 depression assessment
- GAD-7 anxiety assessment
- Responsive design
- Professional UI/UX
- Real-time progress tracking
