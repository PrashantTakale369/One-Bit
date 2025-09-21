const { GoogleGenerativeAI } = require('@google/generative-ai');
const { v4: uuidv4 } = require('uuid');
const mentalHealthPrompts = require('../utils/mentalHealthPrompts');

class GeminiService {
    constructor() {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is required');
        }

        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.model = this.genAI.getGenerativeModel({ 
            model: process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp'
        });
        
        // Store conversation history (in production, use a database)
        this.conversationHistory = new Map();
        
        // Configuration for generation
        this.generationConfig = {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
        };

        this.safetySettings = [
            {
                category: "HARM_CATEGORY_HARASSMENT",
                threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
            {
                category: "HARM_CATEGORY_HATE_SPEECH",
                threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
            {
                category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
            {
                category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
        ];
    }

    async generateResponse(userMessage, context = {}, sessionId = null) {
        try {
            // Create session if not provided
            if (!sessionId) {
                sessionId = uuidv4();
            }

            // Get conversation history
            const history = this.conversationHistory.get(sessionId) || [];

            // Analyze message for mental health context
            const messageAnalysis = this.analyzeMessage(userMessage);
            
            // Build comprehensive prompt
            const systemPrompt = mentalHealthPrompts.getSystemPrompt();
            const contextPrompt = this.buildContextPrompt(messageAnalysis, context, history);
            
            const fullPrompt = `${systemPrompt}\n\n${contextPrompt}\n\nUser: ${userMessage}\n\nMindEase Bot:`;

            // Generate response
            const result = await this.model.generateContent({
                contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
                generationConfig: this.generationConfig,
                safetySettings: this.safetySettings,
            });

            const response = await result.response;
            let responseText = response.text();

            // Post-process response
            responseText = this.enhanceResponse(responseText, messageAnalysis);

            // Update conversation history
            history.push(
                { role: 'user', message: userMessage, timestamp: new Date().toISOString() },
                { role: 'bot', message: responseText, timestamp: new Date().toISOString() }
            );

            // Keep only last 10 exchanges to manage memory
            if (history.length > 20) {
                history.splice(0, history.length - 20);
            }

            this.conversationHistory.set(sessionId, history);

            // Generate resources (removed suggestions for cleaner response)
            const resources = this.generateResources(messageAnalysis);

            return {
                text: responseText,
                sessionId,
                suggestions: [], // Disabled for now
                resources,
                analysis: messageAnalysis
            };

        } catch (error) {
            console.error('Gemini Service Error:', error);
            
            // Fallback response with no suggestions
            return {
                text: this.getFallbackResponse(),
                sessionId: sessionId || uuidv4(),
                suggestions: [], // Disabled for now
                resources: []
            };
        }
    }

    analyzeMessage(message) {
        const lowerMessage = message.toLowerCase();
        
        const analysis = {
            sentiment: 'neutral',
            urgency: 'low',
            topics: [],
            emotions: [],
            needsImmediate: false,
            riskLevel: 'low'
        };

        // Crisis detection
        const crisisKeywords = [
            'suicide', 'kill myself', 'end it all', 'no point living', 
            'hurt myself', 'self harm', 'want to die', 'suicide plan'
        ];
        
        const highRiskKeywords = [
            'hopeless', 'worthless', 'nobody cares', 'give up', 
            'can\'t go on', 'everything is falling apart'
        ];

        // Check for crisis indicators
        if (crisisKeywords.some(keyword => lowerMessage.includes(keyword))) {
            analysis.urgency = 'crisis';
            analysis.riskLevel = 'high';
            analysis.needsImmediate = true;
            analysis.sentiment = 'crisis';
        } else if (highRiskKeywords.some(keyword => lowerMessage.includes(keyword))) {
            analysis.urgency = 'high';
            analysis.riskLevel = 'medium';
            analysis.sentiment = 'negative';
        }

        // Topic detection
        const topicMap = {
            anxiety: ['anxiety', 'anxious', 'worried', 'nervous', 'panic', 'fear'],
            depression: ['depressed', 'sad', 'down', 'empty', 'hopeless', 'worthless'],
            sleep: ['sleep', 'insomnia', 'tired', 'exhausted', 'can\'t sleep'],
            stress: ['stress', 'stressed', 'pressure', 'overwhelmed', 'burden'],
            academic: ['exam', 'study', 'grades', 'assignment', 'academic', 'school'],
            social: ['lonely', 'alone', 'friends', 'social', 'isolated', 'relationships'],
            family: ['family', 'parents', 'home', 'relatives'],
            financial: ['money', 'financial', 'broke', 'afford', 'debt'],
            self_esteem: ['confidence', 'self-worth', 'ugly', 'stupid', 'failure'],
            eating: ['eating', 'food', 'weight', 'body image', 'appetite']
        };

        Object.entries(topicMap).forEach(([topic, keywords]) => {
            if (keywords.some(keyword => lowerMessage.includes(keyword))) {
                analysis.topics.push(topic);
            }
        });

        // Emotion detection
        const emotionMap = {
            sad: ['sad', 'crying', 'tears', 'heartbroken'],
            angry: ['angry', 'mad', 'frustrated', 'furious'],
            scared: ['scared', 'afraid', 'frightened', 'terrified'],
            confused: ['confused', 'lost', 'don\'t know', 'unsure'],
            excited: ['excited', 'happy', 'great', 'awesome'],
            grateful: ['thank', 'grateful', 'appreciate', 'blessed']
        };

        Object.entries(emotionMap).forEach(([emotion, keywords]) => {
            if (keywords.some(keyword => lowerMessage.includes(keyword))) {
                analysis.emotions.push(emotion);
            }
        });

        // Sentiment analysis
        if (analysis.sentiment === 'neutral') {
            const positiveWords = ['good', 'better', 'happy', 'great', 'awesome', 'wonderful'];
            const negativeWords = ['bad', 'worse', 'terrible', 'awful', 'horrible', 'hate'];
            
            const positiveCount = positiveWords.filter(word => lowerMessage.includes(word)).length;
            const negativeCount = negativeWords.filter(word => lowerMessage.includes(word)).length;
            
            if (positiveCount > negativeCount) {
                analysis.sentiment = 'positive';
            } else if (negativeCount > positiveCount) {
                analysis.sentiment = 'negative';
            }
        }

        return analysis;
    }

    buildContextPrompt(analysis, context, history) {
        let prompt = '';

        // Crisis handling
        if (analysis.needsImmediate) {
            prompt += `
🚨 CRISIS DETECTED: This user may be in immediate danger. 
- Prioritize safety and immediate support
- Provide crisis resources immediately
- Use calm, supportive tone
- Encourage professional help
            `;
        }

        // Recent conversation context
        if (history.length > 0) {
            prompt += '\nRecent conversation context:\n';
            const recentHistory = history.slice(-4); // Last 2 exchanges
            recentHistory.forEach(entry => {
                prompt += `${entry.role}: ${entry.message}\n`;
            });
        }

        // Analysis context
        if (analysis.topics.length > 0) {
            prompt += `\nDetected topics: ${analysis.topics.join(', ')}`;
        }
        
        if (analysis.emotions.length > 0) {
            prompt += `\nDetected emotions: ${analysis.emotions.join(', ')}`;
        }

        prompt += `\nSentiment: ${analysis.sentiment}`;
        prompt += `\nUrgency level: ${analysis.urgency}`;

        return prompt;
    }

    enhanceResponse(response, analysis) {
        // Add appropriate emojis
        const emojiMap = {
            anxiety: '🤗',
            depression: '💙',
            sleep: '😴',
            stress: '🧘‍♀️',
            academic: '📚',
            social: '👥',
            positive: '😊',
            crisis: '🆘'
        };

        // Add emoji if not already present
        if (!response.match(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/u)) {
            const relevantEmoji = analysis.topics
                .map(topic => emojiMap[topic])
                .filter(emoji => emoji)[0] || emojiMap[analysis.sentiment] || '😊';
            
            response = response.trim() + ' ' + relevantEmoji;
        }

        // Ensure response ends with supportive statement if it's a serious topic
        if (analysis.sentiment === 'negative' || analysis.urgency === 'high') {
            const supportiveEndings = [
                '\n\nRemember, you\'re not alone in this. 💙',
                '\n\nI\'m here to support you through this. 🤗',
                '\n\nYour feelings are valid, and it\'s okay to seek help. 🌟',
                '\n\nTaking care of your mental health is important. You matter. 💜'
            ];
            
            if (!supportiveEndings.some(ending => response.includes(ending.trim()))) {
                response += supportiveEndings[Math.floor(Math.random() * supportiveEndings.length)];
            }
        }

        return response;
    }

    generateSuggestions(analysis) {
        const suggestions = [];

        if (analysis.topics.includes('anxiety')) {
            suggestions.push('Try breathing exercises', 'Practice mindfulness', 'Talk to a counselor');
        }
        
        if (analysis.topics.includes('sleep')) {
            suggestions.push('Sleep hygiene tips', 'Relaxation techniques', 'Create bedtime routine');
        }
        
        if (analysis.topics.includes('academic')) {
            suggestions.push('Study techniques', 'Time management tips', 'Academic support resources');
        }
        
        if (analysis.topics.includes('social')) {
            suggestions.push('Join student groups', 'Social activities', 'Communication skills');
        }

        if (analysis.urgency === 'high' || analysis.needsImmediate) {
            suggestions.unshift('Talk to counselor now', 'Call crisis hotline', 'Contact emergency services');
        }

        // Default suggestions
        if (suggestions.length === 0) {
            suggestions.push('Self-care tips', 'Relaxation exercises', 'Campus resources');
        }

        return suggestions.slice(0, 3); // Limit to 3 suggestions
    }

    generateResources(analysis) {
        const resources = [];

        if (analysis.needsImmediate) {
            resources.push({
                type: 'emergency',
                title: '🚨 Crisis Support',
                items: [
                    { name: 'National Crisis Lifeline', contact: '988' },
                    { name: 'Crisis Text Line', contact: 'Text HOME to 741741' },
                    { name: 'Campus Emergency', contact: 'Contact campus security' }
                ]
            });
        }

        if (analysis.topics.includes('academic')) {
            resources.push({
                type: 'academic',
                title: '📚 Academic Support',
                items: [
                    { name: 'Study Skills Workshop' },
                    { name: 'Academic Counseling' },
                    { name: 'Tutoring Services' }
                ]
            });
        }

        return resources;
    }

    getFallbackResponse() {
        const responses = [
            "I'm here to listen and support you. Could you tell me a bit more about what's on your mind? 🤗",
            "Thank you for reaching out. Sometimes talking about what we're feeling can help. What would you like to share? 💙",
            "I understand this might be difficult to talk about. I'm here to provide a safe space for you. How can I help today? 🌟",
            "Your wellbeing is important to me. What's been weighing on your mind lately? 😊"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Clean up old sessions (call periodically)
    cleanupSessions() {
        const now = Date.now();
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours
        
        for (const [sessionId, history] of this.conversationHistory.entries()) {
            const lastActivity = new Date(history[history.length - 1]?.timestamp || 0).getTime();
            if (now - lastActivity > maxAge) {
                this.conversationHistory.delete(sessionId);
            }
        }
    }
}

module.exports = new GeminiService();