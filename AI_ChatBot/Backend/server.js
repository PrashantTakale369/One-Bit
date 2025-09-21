const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { body, validationResult } = require('express-validator');

// Load environment variables
dotenv.config();

// Import routes and services
const geminiService = require('./services/geminiService');
const mentalHealthPrompts = require('./utils/mentalHealthPrompts');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));

// CORS configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];
app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: {
        error: 'Too many requests from this IP, please try again later.',
        code: 'RATE_LIMIT_EXCEEDED'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use(limiter);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path} - IP: ${req.ip}`);
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'MindEase Chatbot API',
        version: '1.0.0'
    });
});

// Chat endpoint with validation
app.post('/api/chat', 
    [
        body('message')
            .trim()
            .isLength({ min: 1, max: 1000 })
            .withMessage('Message must be between 1 and 1000 characters'),
        body('sessionId')
            .optional()
            .isUUID()
            .withMessage('Invalid session ID format'),
        body('context')
            .optional()
            .isObject()
            .withMessage('Context must be an object')
    ],
    async (req, res) => {
        try {
            // Check for validation errors
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errors.array()
                });
            }

            const { message, sessionId, context = {} } = req.body;

            // Generate response using Gemini service
            const response = await geminiService.generateResponse(message, context, sessionId);

            res.status(200).json({
                success: true,
                data: {
                    message: response.text,
                    sessionId: response.sessionId,
                    timestamp: new Date().toISOString(),
                    suggestions: response.suggestions || [],
                    resources: response.resources || []
                }
            });

        } catch (error) {
            console.error('Chat endpoint error:', error);
            
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: 'I apologize, but I\'m having trouble processing your message right now. Please try again in a moment. 😊'
            });
        }
    }
);

// Quick responses endpoint
app.get('/api/quick-responses', (req, res) => {
    const quickResponses = [
        { id: 'anxiety', text: 'I feel anxious', emoji: '😰' },
        { id: 'sleep', text: 'I can\'t sleep', emoji: '😴' },
        { id: 'talk', text: 'I need to talk', emoji: '💬' },
        { id: 'overwhelmed', text: 'Feeling overwhelmed', emoji: '😵' },
        { id: 'stress', text: 'Stress management tips', emoji: '🧘' },
        { id: 'focus', text: 'How to focus better', emoji: '🎯' },
        { id: 'lonely', text: 'I feel lonely', emoji: '😔' },
        { id: 'motivation', text: 'Need motivation', emoji: '💪' }
    ];

    res.status(200).json({
        success: true,
        data: quickResponses
    });
});

// Mental health resources endpoint
app.get('/api/resources', (req, res) => {
    const resources = {
        emergency: {
            title: '🚨 Emergency Resources',
            items: [
                { name: 'National Crisis Helpline', number: '988', description: '24/7 crisis support' },
                { name: 'Crisis Text Line', number: '741741', description: 'Text HOME for immediate help' },
                { name: 'Emergency Services', number: '911', description: 'For immediate danger' }
            ]
        },
        college: {
            title: '🏫 College Resources',
            items: [
                { name: 'Campus Counseling Center', description: 'Free counseling services for students' },
                { name: 'Student Health Services', description: 'Medical and mental health support' },
                { name: 'Academic Support Center', description: 'Help with academic stress and time management' },
                { name: 'Peer Support Groups', description: 'Connect with other students facing similar challenges' }
            ]
        },
        selfCare: {
            title: '🌱 Self-Care Resources',
            items: [
                { name: 'Mindfulness Apps', description: 'Headspace, Calm, Insight Timer' },
                { name: 'Exercise Programs', description: 'Campus gym, yoga classes, walking groups' },
                { name: 'Sleep Hygiene Tips', description: 'Improve your sleep quality naturally' },
                { name: 'Study Techniques', description: 'Pomodoro technique, time blocking, active recall' }
            ]
        }
    };

    res.status(200).json({
        success: true,
        data: resources
    });
});

// Session management endpoint
app.post('/api/session/new', (req, res) => {
    const { v4: uuidv4 } = require('uuid');
    const sessionId = uuidv4();
    
    res.status(200).json({
        success: true,
        data: {
            sessionId,
            timestamp: new Date().toISOString(),
            welcomeMessage: "Hello! I'm MindEase Bot, your supportive companion. 🤗 I'm here to provide a safe, judgment-free space where you can share what's on your mind. How are you feeling today?"
        }
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        message: 'The requested endpoint does not exist'
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error('Global error handler:', error);
    
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Something went wrong on our end. Please try again later.'
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    process.exit(0);
});

// Start server
app.listen(PORT, () => {
    console.log(`
🚀 MindEase Chatbot Server running on port ${PORT}
🌍 Environment: ${process.env.NODE_ENV || 'development'}
🤖 AI Model: ${process.env.GEMINI_MODEL}
📅 Started at: ${new Date().toISOString()}
    `);
});