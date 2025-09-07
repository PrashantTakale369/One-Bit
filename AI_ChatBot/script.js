// DOM Elements
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const chatMessages = document.getElementById('chatMessages');
const quickActionButtons = document.querySelectorAll('.quick-action-btn');
const supportButtons = document.querySelectorAll('.support-btn');
const sidebarItems = document.querySelectorAll('.sidebar-item');

// Sample bot responses
const botResponses = {
    'anxiety': [
        "I understand you're feeling anxious. Let's try some breathing exercises together. Take a deep breath in for 4 counts, hold for 4, and exhale for 6.",
        "Anxiety can be overwhelming. Would you like to talk about what's triggering these feelings?",
        "Here are some quick anxiety relief techniques: 5-4-3-2-1 grounding (name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste)."
    ],
    'sleep': [
        "Sleep issues can really affect your wellbeing. Let's explore some sleep hygiene tips that might help.",
        "Try creating a bedtime routine: dim lights 1 hour before bed, avoid screens, and practice relaxation techniques.",
        "What time do you usually go to bed? Sometimes adjusting your sleep schedule can make a big difference."
    ],
    'overwhelmed': [
        "Feeling overwhelmed is completely valid. Let's break things down into smaller, manageable pieces.",
        "When everything feels too much, try the 'One Thing' approach - focus on just one task at a time.",
        "Would you like to talk about what's making you feel overwhelmed? Sometimes sharing can help lighten the load."
    ],
    'stress': [
        "Here are some effective stress management techniques: deep breathing, progressive muscle relaxation, and mindfulness meditation.",
        "Stress is your body's response to challenges. Let's work on some coping strategies together.",
        "Try the 4-7-8 breathing technique: Breathe in for 4, hold for 7, exhale for 8. This can help calm your nervous system."
    ],
    'focus': [
        "For better focus, try the Pomodoro Technique: 25 minutes of focused work followed by a 5-minute break.",
        "Creating a distraction-free environment can significantly improve concentration. What's your study space like?",
        "Sometimes lack of focus is linked to stress or anxiety. Are there any underlying concerns affecting your concentration?"
    ],
    'default': [
        "I'm here to listen and support you. Can you tell me more about what you're experiencing?",
        "Thank you for sharing with me. Your feelings are valid, and I'm here to help in any way I can.",
        "That sounds challenging. Would you like to explore some coping strategies or just talk through your feelings?",
        "I appreciate you reaching out. Remember, seeking support is a sign of strength, not weakness."
    ]
};

// Initialize chat functionality
function initializeChat() {
    // Send button click handler
    sendButton.addEventListener('click', handleSendMessage);
    
    // Enter key handler for message input
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    });
    
    // Quick action buttons
    quickActionButtons.forEach(button => {
        button.addEventListener('click', function() {
            const message = this.textContent;
            sendUserMessage(message);
            
            // Determine response category
            let category = 'default';
            if (message.toLowerCase().includes('anxious')) category = 'anxiety';
            else if (message.toLowerCase().includes('sleep')) category = 'sleep';
            else if (message.toLowerCase().includes('overwhelmed')) category = 'overwhelmed';
            else if (message.toLowerCase().includes('stress')) category = 'stress';
            else if (message.toLowerCase().includes('focus')) category = 'focus';
            
            setTimeout(() => {
                sendBotResponse(category);
            }, 1000);
        });
    });
    
    // Support buttons
    supportButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (this.classList.contains('counsellor-btn')) {
                showAlert('Connecting you to a counsellor...', 'info');
            } else if (this.classList.contains('helpline-btn')) {
                showAlert('Emergency Helpline: 1-800-HELP (4357)', 'info');
            }
        });
    });
    
    // Sidebar navigation
    sidebarItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all items
            sidebarItems.forEach(i => i.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Handle navigation based on the clicked item
            const itemText = this.querySelector('span').textContent;
            if (itemText !== 'AI Chatbot') {
                showAlert(`Navigating to ${itemText}...`, 'info');
            }
        });
    });
}

// Handle sending user messages
function handleSendMessage() {
    const message = messageInput.value.trim();
    if (message === '') return;
    
    sendUserMessage(message);
    messageInput.value = '';
    
    // Determine appropriate bot response
    let category = determineResponseCategory(message);
    
    // Add typing indicator
    showTypingIndicator();
    
    // Send bot response after delay
    setTimeout(() => {
        hideTypingIndicator();
        sendBotResponse(category);
    }, 1500);
}

// Determine response category based on message content
function determineResponseCategory(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety') || lowerMessage.includes('worried')) {
        return 'anxiety';
    } else if (lowerMessage.includes('sleep') || lowerMessage.includes('insomnia') || lowerMessage.includes('tired')) {
        return 'sleep';
    } else if (lowerMessage.includes('overwhelmed') || lowerMessage.includes('too much') || lowerMessage.includes('stressed out')) {
        return 'overwhelmed';
    } else if (lowerMessage.includes('stress') || lowerMessage.includes('pressure')) {
        return 'stress';
    } else if (lowerMessage.includes('focus') || lowerMessage.includes('concentrate') || lowerMessage.includes('distracted')) {
        return 'focus';
    } else {
        return 'default';
    }
}

// Send user message
function sendUserMessage(message) {
    const messageElement = createMessageElement(message, 'user');
    chatMessages.appendChild(messageElement);
    scrollToBottom();
}

// Send bot response
function sendBotResponse(category = 'default') {
    const responses = botResponses[category] || botResponses.default;
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    const messageElement = createMessageElement(randomResponse, 'bot');
    chatMessages.appendChild(messageElement);
    scrollToBottom();
}

// Create message element
function createMessageElement(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    if (sender === 'bot') {
        const avatar = document.createElement('div');
        avatar.className = 'avatar bot-avatar';
        avatar.innerHTML = '<i class="fas fa-robot"></i>';
        messageDiv.appendChild(avatar);
    }
    
    const content = document.createElement('div');
    content.className = 'message-content';
    content.innerHTML = `<p>${text}</p>`;
    messageDiv.appendChild(content);
    
    return messageDiv;
}

// Show typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-indicator';
    typingDiv.innerHTML = `
        <div class="avatar bot-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="message-content">
            <p>
                <span class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </span>
                Bot is typing...
            </p>
        </div>
    `;
    
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
}

// Hide typing indicator
function hideTypingIndicator() {
    const typingIndicator = document.querySelector('.typing-indicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Scroll to bottom of chat
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Show alert/notification
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'info' ? '#2196F3' : '#f44336'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1000;
        font-weight: 500;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

// Add CSS for typing animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .typing-dots {
        display: inline-flex;
        gap: 2px;
    }
    
    .typing-dots span {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #666;
        animation: typing 1.4s infinite;
    }
    
    .typing-dots span:nth-child(2) {
        animation-delay: 0.2s;
    }
    
    .typing-dots span:nth-child(3) {
        animation-delay: 0.4s;
    }
    
    @keyframes typing {
        0%, 60%, 100% {
            transform: translateY(0);
        }
        30% {
            transform: translateY(-10px);
        }
    }
`;
document.head.appendChild(style);

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeChat();
    
    // Add welcome message delay
    setTimeout(() => {
        console.log('MindEase AI Chatbot initialized successfully!');
    }, 500);
});

// Handle logout functionality
document.querySelector('.logout-btn').addEventListener('click', function() {
    if (confirm('Are you sure you want to logout?')) {
        showAlert('Logging out...', 'info');
        setTimeout(() => {
            // In a real app, this would redirect to login page
            window.location.href = '#login';
        }, 1000);
    }
});

// Handle responsive menu toggle for mobile
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.classList.toggle('mobile-open');
}

// Add mobile menu toggle for smaller screens
const mobileMenuToggle = document.createElement('button');
mobileMenuToggle.className = 'mobile-menu-toggle';
mobileMenuToggle.innerHTML = '<i class="fas fa-bars"></i>';
mobileMenuToggle.style.cssText = `
    display: none;
    background: none;
    border: none;
    color: white;
    font-size: 1.5rem;
    cursor: pointer;
    @media (max-width: 768px) {
        display: block;
    }
`;

// Insert mobile toggle after logo
document.querySelector('.logo').parentNode.insertBefore(
    mobileMenuToggle, 
    document.querySelector('.nav-menu')
);

mobileMenuToggle.addEventListener('click', toggleMobileMenu);

// Smooth scrolling for chat messages
function smoothScrollToBottom() {
    chatMessages.scrollTo({
        top: chatMessages.scrollHeight,
        behavior: 'smooth'
    });
}

// Enhanced message handling with better UX
function enhancedSendMessage(message, isQuickAction = false) {
    if (!message.trim()) return;
    
    // Add message to chat
    sendUserMessage(message);
    
    // Show typing indicator
    showTypingIndicator();
    
    // Determine response with slight delay for better UX
    const delay = isQuickAction ? 800 : 1200;
    
    setTimeout(() => {
        hideTypingIndicator();
        const category = determineResponseCategory(message);
        sendBotResponse(category);
    }, delay);
}

// Add message timestamps (optional feature)
function addTimestamp(messageElement) {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    const timestamp = document.createElement('div');
    timestamp.className = 'message-timestamp';
    timestamp.textContent = timeString;
    timestamp.style.cssText = `
        font-size: 0.75rem;
        color: #999;
        margin-top: 0.5rem;
        text-align: right;
    `;
    
    messageElement.appendChild(timestamp);
}

// Enhanced error handling
function handleError(error) {
    console.error('Chat error:', error);
    showAlert('Something went wrong. Please try again.', 'error');
}

// Add connection status indicator
function updateConnectionStatus(isConnected = true) {
    const statusIndicator = document.querySelector('.connection-status') || createConnectionIndicator();
    
    statusIndicator.textContent = isConnected ? 'Connected' : 'Disconnected';
    statusIndicator.className = `connection-status ${isConnected ? 'connected' : 'disconnected'}`;
}

function createConnectionIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'connection-status connected';
    indicator.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        padding: 0.5rem 1rem;
        border-radius: 20px;
        font-size: 0.8rem;
        font-weight: 500;
        z-index: 1000;
    `;
    
    const style = document.createElement('style');
    style.textContent += `
        .connection-status.connected {
            background: #4CAF50;
            color: white;
        }
        .connection-status.disconnected {
            background: #f44336;
            color: white;
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(indicator);
    
    return indicator;
}

// Initialize connection status
updateConnectionStatus(true);

// Simulate periodic connection checks
setInterval(() => {
    // In a real app, this would check actual connection status
    updateConnectionStatus(navigator.onLine);
}, 30000);

// Handle online/offline events
window.addEventListener('online', () => updateConnectionStatus(true));
window.addEventListener('offline', () => updateConnectionStatus(false));