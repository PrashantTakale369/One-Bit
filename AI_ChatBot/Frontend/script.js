// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let currentSessionId = null;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', async () => {
    await initializeSession();
    setupEventListeners();
    loadQuickResponses();
});

// API Functions
async function initializeSession() {
    try {
        const response = await fetch(`${API_BASE_URL}/session/new`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Failed to initialize session');
        }

        const data = await response.json();
        if (data.success) {
            currentSessionId = data.data.sessionId;
            // Add welcome message
            addMessage(data.data.welcomeMessage, false);
        }
    } catch (error) {
        console.error('Session initialization failed:', error);
        addMessage('Hello! I\'m MindEase Bot. I\'m here to support you. How are you feeling today? 🤗', false);
    }
}

async function sendMessageToAPI(message) {
    try {
        const response = await fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                sessionId: currentSessionId,
                context: {
                    timestamp: new Date().toISOString(),
                    platform: 'web'
                }
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success) {
            return {
                message: data.data.message,
                suggestions: data.data.suggestions || [],
                resources: data.data.resources || []
            };
        } else {
            throw new Error(data.error || 'API request failed');
        }
    } catch (error) {
        console.error('API Error:', error);
        
        // Fallback responses based on message content
        return {
            message: getFallbackResponse(message),
            suggestions: ['Talk to a counselor', 'Try breathing exercises', 'Take a break'],
            resources: []
        };
    }
}

async function loadQuickResponses() {
    try {
        const response = await fetch(`${API_BASE_URL}/quick-responses`);
        if (response.ok) {
            const data = await response.json();
            if (data.success) {
                updateQuickResponseButtons(data.data);
            }
        }
    } catch (error) {
        console.error('Failed to load quick responses:', error);
    }
}

// UI Functions
function setupEventListeners() {
    const chatInput = document.querySelector('.chat-input');
    const sendBtn = document.querySelector('.send-btn');
    
    // Send message on button click
    sendBtn.addEventListener('click', handleSendMessage);
    
    // Send message on Enter key
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    });

    // Quick response buttons
    setupQuickResponseButtons();
    
    // Action buttons
    setupActionButtons();
    
    // Navigation
    setupNavigation();
    
    // Auto-focus input
    chatInput.focus();
}

function setupQuickResponseButtons() {
    document.querySelectorAll('.quick-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const message = btn.textContent.trim();
            await handleUserMessage(message);
        });
    });
}

function setupActionButtons() {
    const counselorBtn = document.querySelector('.talk-counselor');
    const helplineBtn = document.querySelector('.call-helpline');
    
    if (counselorBtn) {
        counselorBtn.addEventListener('click', () => {
            showResourceModal('counselor');
        });
    }
    
    if (helplineBtn) {
        helplineBtn.addEventListener('click', () => {
            showResourceModal('helpline');
        });
    }
}

function setupNavigation() {
    // Navigation items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Update active state
            document.querySelectorAll('.nav-item').forEach(navItem => {
                navItem.classList.remove('active');
            });
            item.classList.add('active');
        });
    });

    // Logout
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to logout?')) {
                // Clear session
                currentSessionId = null;
                // Redirect or clear chat
                clearChat();
                alert('Logged out successfully!');
            }
        });
    }
}

async function handleSendMessage() {
    const chatInput = document.querySelector('.chat-input');
    const message = chatInput.value.trim();
    
    if (!message) return;
    
    // Clear input immediately
    chatInput.value = '';
    
    await handleUserMessage(message);
}

async function handleUserMessage(message) {
    // Add user message to chat
    addMessage(message, true);
    
    // Show typing indicator
    const typingId = showTypingIndicator();
    
    try {
        // Get AI response
        const response = await sendMessageToAPI(message);
        
        // Remove typing indicator
        removeTypingIndicator(typingId);
        
        // Add bot response
        addMessage(response.message, false);
        if (response.resources && response.resources.length > 0) {
            addResources(response.resources);
        }
        
    } catch (error) {
        console.error('Error handling message:', error);
        removeTypingIndicator(typingId);
        addMessage('I apologize, but I\'m having trouble right now. Please try again in a moment. 😊', false);
    }
}

function addMessage(content, isUser = false) {
    const chatMessages = document.querySelector('.chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message' + (isUser ? ' user-message' : '');
    
    if (!isUser) {
        messageDiv.innerHTML = `
            <div class="bot-avatar">🤖</div>
            <div class="message-content">
                <div class="message-text">${formatMessageContent(content)}</div>
                <div class="message-timestamp">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-content user-msg">
                <div class="message-text">${escapeHtml(content)}</div>
                <div class="message-timestamp">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
            </div>
        `;
    }
    
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

function showTypingIndicator() {
    const chatMessages = document.querySelector('.chat-messages');
    const typingDiv = document.createElement('div');
    const typingId = 'typing-' + Date.now();
    
    typingDiv.id = typingId;
    typingDiv.className = 'message typing-indicator';
    typingDiv.innerHTML = `
        <div class="bot-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-animation">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
    
    return typingId;
}

function removeTypingIndicator(typingId) {
    const typingElement = document.getElementById(typingId);
    if (typingElement) {
        typingElement.remove();
    }
}

function addSuggestions(suggestions) {
    const chatMessages = document.querySelector('.chat-messages');
    const suggestionsDiv = document.createElement('div');
    
    suggestionsDiv.className = 'suggestions-container';
    suggestionsDiv.innerHTML = `
        <div class="suggestions-title">💡 Suggestions:</div>
        <div class="suggestions-list">
            ${suggestions.map(suggestion => 
                `<button class="suggestion-btn" onclick="handleUserMessage('${escapeHtml(suggestion)}')">${suggestion}</button>`
            ).join('')}
        </div>
    `;
    
    chatMessages.appendChild(suggestionsDiv);
    scrollToBottom();
}

function addResources(resources) {
    const chatMessages = document.querySelector('.chat-messages');
    const resourcesDiv = document.createElement('div');
    
    resourcesDiv.className = 'resources-container';
    let resourcesHTML = '<div class="resources-title">🔗 Resources:</div>';
    
    resources.forEach(resource => {
        resourcesHTML += `
            <div class="resource-item">
                <div class="resource-title">${resource.title}</div>
                <div class="resource-items">
                    ${resource.items.map(item => 
                        `<div class="resource-link">
                            <span class="resource-name">${item.name}</span>
                            ${item.contact ? `<span class="resource-contact">${item.contact}</span>` : ''}
                            ${item.description ? `<span class="resource-desc">${item.description}</span>` : ''}
                        </div>`
                    ).join('')}
                </div>
            </div>
        `;
    });
    
    resourcesDiv.innerHTML = resourcesHTML;
    chatMessages.appendChild(resourcesDiv);
    scrollToBottom();
}

function updateQuickResponseButtons(responses) {
    const quickResponsesContainer = document.querySelector('.quick-responses');
    if (!quickResponsesContainer) return;
    
    quickResponsesContainer.innerHTML = responses.map(response => 
        `<button class="quick-btn">${response.emoji} ${response.text}</button>`
    ).join('');
    
    // Re-setup event listeners
    setupQuickResponseButtons();
}

function scrollToBottom() {
    const chatMessages = document.querySelector('.chat-messages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function formatMessageContent(content) {
    // Convert bullet points to HTML lists
    content = content.replace(/^• (.+)$/gm, '<li>$1</li>');
    content = content.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    
    // Convert **bold** to HTML
    content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Convert newlines to br tags
    content = content.replace(/\n/g, '<br>');
    
    return content;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getFallbackResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety')) {
        return "I understand you're feeling anxious.Try taking slow, deep breaths. Breathe in for 4 counts, hold for 4, then exhale for 6. You're not alone in this. 🤗";
    }
    
    if (lowerMessage.includes('sad') || lowerMessage.includes('depressed')) {
        return "I hear that you're going through a tough time. Your feelings are valid, and it's okay to not be okay sometimes. Consider reaching out to your campus counseling center for additional support. 💙";
    }
    
    if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelmed')) {
        return "Feeling overwhelmed is tough. Let's try to break things down into smaller, manageable pieces. What's the most pressing thing on your mind right now? 🧘‍♀️";
    }
    
    if (lowerMessage.includes('sleep') || lowerMessage.includes('tired')) {
        return "Sleep issues can really affect everything else. Try establishing a consistent bedtime routine and avoiding screens before bed. Your campus health center might also have resources for sleep support. 😴";
    }
    
    return "Thank you for sharing that with me. I'm here to listen and support you. Could you tell me a bit more about what's on your mind? 🤗";
}

function showResourceModal(type) {
    let title, content;
    
    if (type === 'counselor') {
        title = '👩‍⚕️ Talk to a Counselor';
        content = `
            <div class="resource-modal-content">
                <h3>Campus Counseling Services</h3>
                <p>Professional counselors are available to provide confidential support:</p>
                <ul>
                    <li><strong>Individual Counseling:</strong> One-on-one sessions with trained therapists</li>
                    <li><strong>Group Therapy:</strong> Connect with peers facing similar challenges</li>
                    <li><strong>Crisis Support:</strong> Immediate help during difficult times</li>
                    <li><strong>Workshops:</strong> Stress management, study skills, and wellness topics</li>
                </ul>
                <div class="contact-info">
                    <p><strong>To schedule:</strong> Visit the Student Health Center or call your campus counseling office</p>
                    <p><strong>Remember:</strong> All sessions are completely confidential</p>
                </div>
            </div>
        `;
    } else if (type === 'helpline') {
        title = '📞 Crisis Support & Helplines';
        content = `
            <div class="resource-modal-content">
                <h3>Immediate Support Available 24/7</h3>
                <div class="crisis-contacts">
                    <div class="contact-item">
                        <strong>🆘 Crisis Lifeline:</strong>
                        <span class="phone-number">988</span>
                        <p>Free, confidential support 24/7 for people in distress</p>
                    </div>
                    <div class="contact-item">
                        <strong>💬 Crisis Text Line:</strong>
                        <span class="phone-number">Text HOME to 741741</span>
                        <p>24/7 crisis support via text message</p>
                    </div>
                    <div class="contact-item">
                        <strong>🚨 Emergency Services:</strong>
                        <span class="phone-number">911</span>
                        <p>For immediate danger or medical emergencies</p>
                    </div>
                </div>
                <p class="support-message">💙 Remember: Reaching out for help is a sign of strength, not weakness.</p>
            </div>
        `;
    }
    
    // Create and show modal
    const modal = document.createElement('div');
    modal.className = 'resource-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="this.parentElement.remove()"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h2>${title}</h2>
                <button class="modal-close" onclick="this.closest('.resource-modal').remove()">×</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function clearChat() {
    const chatMessages = document.querySelector('.chat-messages');
    chatMessages.innerHTML = `
        <div class="message">
            <div class="bot-avatar">🤖</div>
            <div class="message-content">
                <div class="message-text">Hello! I'm MindEase Bot. How are you feeling today? 🤗</div>
            </div>
        </div>
    `;
}