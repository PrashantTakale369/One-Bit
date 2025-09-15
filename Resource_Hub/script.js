// DOM Elements
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const typeFilter = document.getElementById('typeFilter');
const resourceCategories = document.getElementById('resourceCategories');
const resourceModal = document.getElementById('resourceModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const sidebarItems = document.querySelectorAll('.sidebar-item');

// Sample resource content for modal
const resourceContent = {
    'anxiety-relief': {
        type: 'video',
        title: '5-Minute Anxiety Relief Techniques',
        content: `
            <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <p><strong>Video Preview:</strong> This guided session teaches you quick, effective techniques to manage anxiety in just 5 minutes.</p>
                <div style="background: #667eea; color: white; padding: 0.5rem; border-radius: 4px; margin: 1rem 0; text-align: center;">
                    <i class="fas fa-play" style="margin-right: 0.5rem;"></i>
                    Click here to watch the full video
                </div>
            </div>
            <h3>What you'll learn:</h3>
            <ul>
                <li>4-7-8 breathing technique</li>
                <li>Progressive muscle relaxation</li>
                <li>Grounding exercises</li>
                <li>Quick mindfulness practices</li>
            </ul>
            <p><strong>Duration:</strong> 5 minutes<br>
            <strong>Instructor:</strong> Dr. Sarah Chen, Clinical Psychologist</p>
        `
    },
    'panic-attacks': {
        type: 'article',
        title: 'Understanding Panic Attacks',
        content: `
            <p>Panic attacks can be frightening experiences, but understanding them is the first step to managing them effectively.</p>
            <h3>What is a Panic Attack?</h3>
            <p>A panic attack is a sudden episode of intense fear or anxiety that triggers severe physical reactions when there is no real danger or apparent cause.</p>
            <h3>Common Symptoms:</h3>
            <ul>
                <li>Rapid heart rate</li>
                <li>Shortness of breath</li>
                <li>Sweating or chills</li>
                <li>Trembling or shaking</li>
                <li>Feeling of impending doom</li>
            </ul>
            <h3>Immediate Coping Strategies:</h3>
            <ul>
                <li>Focus on your breathing</li>
                <li>Use the 5-4-3-2-1 grounding technique</li>
                <li>Remind yourself that this will pass</li>
                <li>Find a safe, quiet space</li>
            </ul>
            <div style="background: #e8f4fd; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                <strong>Remember:</strong> If you experience frequent panic attacks, consider speaking with a mental health professional.
            </div>
        `
    },
    'breathing-exercise': {
        type: 'audio',
        title: 'Guided Breathing Exercise',
        content: `
            <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <p><strong>Audio Preview:</strong> A calming guided breathing session to help you relax and center yourself.</p>
                <div style="background: #f39c12; color: white; padding: 0.5rem; border-radius: 4px; margin: 1rem 0; text-align: center;">
                    <i class="fas fa-headphones" style="margin-right: 0.5rem;"></i>
                    Click here to listen to the full audio
                </div>
            </div>
            <h3>This session includes:</h3>
            <ul>
                <li>Gentle introduction and setup</li>
                <li>Deep abdominal breathing</li>
                <li>Box breathing technique</li>
                <li>Calming visualization</li>
                <li>Peaceful conclusion</li>
            </ul>
            <p><strong>Duration:</strong> 10 minutes<br>
            <strong>Narrator:</strong> Emma Thompson, Certified Mindfulness Coach</p>
            <div style="background: #d4edda; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                <strong>Tip:</strong> Find a comfortable position and use headphones for the best experience.
            </div>
        `
    }
};

function initializeResourceHub() {
    searchInput.addEventListener('input', filterResources);

    categoryFilter.addEventListener('change', filterResources);
    typeFilter.addEventListener('change', filterResources);

    sidebarItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            sidebarItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            const itemText = this.querySelector('span').textContent;
            if (itemText !== 'Resource Hub') {
                showAlert(`Navigating to ${itemText}...`, 'info');
            }
        });
    });

    document.addEventListener('click', function(e) {
        if (e.target.closest('.action-btn') && e.target.closest('.action-btn').title === 'Bookmark') {
            e.preventDefault();
            const bookmarkBtn = e.target.closest('.action-btn');
            const icon = bookmarkBtn.querySelector('i');
            if (icon.classList.contains('fas')) {
                icon.classList.remove('fas');
                icon.classList.add('far');
                showAlert('Resource bookmarked!', 'success');
            } else {
                icon.classList.remove('far');
                icon.classList.add('fas');
                showAlert('Bookmark removed!', 'info');
            }
        }
    });
}

function filterResources() {
    const searchTerm = searchInput.value.toLowerCase();
    const categoryValue = categoryFilter.value;
    const typeValue = typeFilter.value;
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        const categoryMatch = categoryValue === 'all' || card.dataset.category === categoryValue;
        let hasVisibleResources = false;
        const resourceItems = card.querySelectorAll('.resource-item');
        resourceItems.forEach(item => {
            const title = item.querySelector('h4').textContent.toLowerCase();
            const meta = item.querySelector('.resource-meta').textContent.toLowerCase();
            const resourceType = getResourceType(item);
            const searchMatch = title.includes(searchTerm) || meta.includes(searchTerm);
            const typeMatch = typeValue === 'all' || resourceType === typeValue;
            if (searchMatch && typeMatch) {
                item.style.display = 'flex';
                hasVisibleResources = true;
            } else {
                item.style.display = 'none';
            }
        });
        if (categoryMatch && (hasVisibleResources || searchTerm === '')) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function getResourceType(item) {
    const icon = item.querySelector('.resource-type-icon');
    if (icon.classList.contains('video')) return 'video';
    if (icon.classList.contains('article')) return 'article';
    if (icon.classList.contains('audio')) return 'audio';
    if (icon.classList.contains('guide')) return 'guide';
    return 'unknown';
}

function openResource(type, resourceId) {
    const resource = resourceContent[resourceId];
    if (resource) {
        modalTitle.textContent = resource.title;
        modalBody.innerHTML = resource.content;
    } else {
        modalTitle.textContent = 'Resource Not Available';
        modalBody.innerHTML = `
            <p>This resource is currently being prepared. Please check back later!</p>
            <div style="background: #fff3cd; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                <strong>Coming Soon:</strong> We're working hard to bring you high-quality content. This ${type} will be available soon.
            </div>
        `;
    }
    resourceModal.classList.add('show');
}

function closeModal() {
    resourceModal.classList.remove('show');
}

resourceModal.addEventListener('click', function(e) {
    if (e.target === resourceModal) {
        closeModal();
    }
});

function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    const colors = {
        info: '#2196F3',
        success: '#4CAF50',
        warning: '#FF9800',
        error: '#f44336'
    };
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type] || colors.info};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 2000;
        font-weight: 500;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(alertDiv);
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        showAlert('Logging out...', 'info');
        setTimeout(() => {
            window.location.href = '#login';
        }, 1000);
    }
}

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
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', function() {
    initializeResourceHub();
    document.querySelector('.logout-btn').addEventListener('click', handleLogout);
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && resourceModal.classList.contains('show')) {
        closeModal();
    }
    if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        searchInput.focus();
    }
});
function smoothScrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}
function trackResourceInteraction(action, resourceId, resourceType) {
    console.log(`Resource ${action}: ${resourceId} (${resourceType})`);
}
function openResourceWithTracking(type, resourceId) {
    trackResourceInteraction('opened', resourceId, type);
    openResource(type, resourceId);
}
