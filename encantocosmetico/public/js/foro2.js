// Forum functionality - Complete Code

// Sample users for mentions
const users = [
    'AnaRodríguez', 'ValentinaLópez', 'CarlosMendoza', 'MaríaFernanda', 
    'LauraMartínez', 'SofíaGarcía', 'Usuario'
];

// Toggle Search Modal
function toggleSearch() {
    const modal = document.getElementById('searchModal');
    modal.classList.toggle('active');
    if (modal.classList.contains('active')) {
        document.getElementById('searchInput').focus();
    }
    document.body.style.overflow = modal.classList.contains('active') ? 'hidden' : 'auto';
}

// Search Posts
function searchPosts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const resultsContainer = document.getElementById('searchResults');
    
    if (searchTerm.length < 2) {
        resultsContainer.innerHTML = '<p class="search-placeholder">Escribe al menos 2 caracteres...</p>';
        return;
    }
    
    const posts = document.querySelectorAll('.post-card');
    const results = [];
    
    posts.forEach(post => {
        const title = post.querySelector('.post-title')?.textContent.toLowerCase();
        const excerpt = post.querySelector('.post-excerpt')?.textContent.toLowerCase();
        
        if (title?.includes(searchTerm) || excerpt?.includes(searchTerm)) {
            results.push({
                title: post.querySelector('.post-title')?.textContent,
                excerpt: post.querySelector('.post-excerpt')?.textContent.substring(0, 100) + '...',
                post: post
            });
        }
    });
    
    if (results.length === 0) {
        resultsContainer.innerHTML = '<p class="search-placeholder">No se encontraron resultados</p>';
        return;
    }
    
    resultsContainer.innerHTML = results.map((result, index) => `
        <div class="search-result-item" onclick="scrollToPost(${index})">
            <div class="search-result-title">${result.title}</div>
            <div class="search-result-excerpt">${result.excerpt}</div>
        </div>
    `).join('');
    
    // Store results for scrolling
    window.searchResults = results;
}

// Scroll to post from search
function scrollToPost(index) {
    if (window.searchResults && window.searchResults[index]) {
        toggleSearch();
        window.searchResults[index].post.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.searchResults[index].post.style.animation = 'highlight 2s';
    }
}

// Toggle Notifications
function toggleNotifications() {
    const panel = document.getElementById('notificationsPanel');
    panel.classList.toggle('active');
}

// Mark all notifications as read
function markAllRead() {
    const notifications = document.querySelectorAll('.notification-item');
    notifications.forEach(notif => notif.classList.remove('unread'));
    
    const badge = document.querySelector('.notification-badge');
    if (badge) badge.textContent = '0';
    
    setTimeout(() => {
        toggleNotifications();
    }, 500);
}

// Close notifications when clicking outside
document.addEventListener('click', function(e) {
    const panel = document.getElementById('notificationsPanel');
    const btn = document.querySelector('.notifications-btn');
    
    if (panel && btn && !panel.contains(e.target) && !btn.contains(e.target)) {
        panel.classList.remove('active');
    }
});

// Check for mentions in textarea
function checkMentions(textarea) {
    const text = textarea.value;
    const lastAtSymbol = text.lastIndexOf('@');
    
    if (lastAtSymbol !== -1 && lastAtSymbol === text.length - 1) {
        showMentionSuggestions(textarea);
    } else if (lastAtSymbol !== -1) {
        const query = text.substring(lastAtSymbol + 1).toLowerCase();
        if (query && !query.includes(' ')) {
            showMentionSuggestions(textarea, query);
        } else {
            hideMentionSuggestions();
        }
    } else {
        hideMentionSuggestions();
    }
}

// Show mention suggestions
function showMentionSuggestions(textarea, query = '') {
    let container = document.querySelector('.mention-dropdown');
    
    if (!container) {
        container = document.createElement('div');
        container.className = 'mention-dropdown';
        textarea.parentElement.appendChild(container);
    }
    
    const filteredUsers = query 
        ? users.filter(u => u.toLowerCase().includes(query))
        : users;
    
    if (filteredUsers.length === 0) {
        hideMentionSuggestions();
        return;
    }
    
    container.innerHTML = filteredUsers.map(user => `
        <div class="mention-item" onclick="insertMention('${user}', event)">
            <div class="user-avatar" style="width: 30px; height: 30px; font-size: 0.9rem;">${user.charAt(0)}</div>
            <span>${user}</span>
        </div>
    `).join('');
    
    container.style.display = 'block';
}

// Hide mention suggestions
function hideMentionSuggestions() {
    const dropdown = document.querySelector('.mention-dropdown');
    if (dropdown) {
        dropdown.style.display = 'none';
    }
}

// Insert mention
function insertMention(username, event) {
    event.stopPropagation();
    const textareas = document.querySelectorAll('textarea');
    
    textareas.forEach(textarea => {
        if (textarea === document.activeElement) {
            const text = textarea.value;
            const lastAtSymbol = text.lastIndexOf('@');
            textarea.value = text.substring(0, lastAtSymbol) + '@' + username + ' ';
            textarea.focus();
        }
    });
    
    hideMentionSuggestions();
}

// Preview uploaded image
let uploadedImageData = null;

function previewImage(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            uploadedImageData = e.target.result;
            const preview = document.getElementById('imagePreview');
            preview.innerHTML = `
                <img src="${e.target.result}" alt="Preview">
                <button class="remove-image-btn" onclick="removeImage()">✕</button>
            `;
        };
        reader.readAsDataURL(file);
    }
}

// Remove image
function removeImage() {
    uploadedImageData = null;
    document.getElementById('imagePreview').innerHTML = '';
    document.getElementById('postImage').value = '';
}

// Preview reply image
function previewReplyImage(event, input) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.createElement('div');
            preview.className = 'image-preview';
            preview.innerHTML = `
                <img src="${e.target.result}" alt="Preview" style="max-width: 200px; border-radius: 10px; margin-top: 0.5rem;">
                <button class="remove-image-btn" onclick="this.parentElement.remove()">✕</button>
            `;
            input.parentElement.parentElement.insertBefore(preview, input.parentElement.nextSibling);
        };
        reader.readAsDataURL(file);
    }
}

// Toggle replies section
function toggleReplies(button) {
    const postCard = button.closest('.post-card');
    const repliesSection = postCard.querySelector('.replies-section');
    
    if (repliesSection) {
        if (repliesSection.style.display === 'none' || !repliesSection.style.display) {
            repliesSection.style.display = 'block';
            button.style.background = 'var(--light-pink)';
        } else {
            repliesSection.style.display = 'none';
            button.style.background = '';
        }
    }
}

// Share post
function sharePost(button) {
    const postCard = button.closest('.post-card');
    const title = postCard.querySelector('.post-title').textContent;
    
    if (navigator.share) {
        navigator.share({
            title: title,
            text: 'Mira este tema en Encanto Cosmético',
            url: window.location.href
        });
    } else {
        // Fallback: copy to clipboard
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            showNotification('Enlace copiado al portapapeles');
        });
    }
}

// Show temporary notification
function showNotification(message) {
    const notif = document.createElement('div');
    notif.textContent = message;
    notif.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: var(--primary-pink);
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.remove();
    }, 3000);
}

// New Post Form Submission
document.getElementById('newPostForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const title = document.getElementById('postTitle').value;
    const category = document.getElementById('postCategory').value;
    const content = document.getElementById('postContent').value;
    
    if (!title || !category || !content) {
        alert('Por favor, completa todos los campos.');
        return;
    }
    
    const newPost = {
        title: title,
        category: category,
        content: content,
        image: uploadedImageData,
        author: 'Usuario',
        timestamp: new Date().toISOString(),
        likes: 0,
        replies: 0
    };
    
    console.log('New post created:', newPost);
    addPostToList(newPost);
    
    this.reset();
    removeImage();
    
    showNotification('¡Tu tema ha sido publicado exitosamente!');
    document.querySelector('.posts-list').scrollIntoView({ behavior: 'smooth' });
});

// Add post to list
function addPostToList(post) {
    const postsList = document.getElementById('postsList');
    const categoryClass = post.category.toLowerCase();
    
    const postCard = document.createElement('article');
    postCard.className = 'post-card';
    postCard.innerHTML = `
        <div class="post-header">
            <div class="user-info">
                <div class="user-avatar">${post.author.charAt(0).toUpperCase()}</div>
                <div class="user-details">
                    <span class="user-name">${post.author}</span>
                    <span class="post-time">Justo ahora</span>
                </div>
            </div>
            <span class="category-badge ${categoryClass}">${capitalizeFirst(post.category)}</span>
        </div>
        <div class="post-body">
            <h3 class="post-title">${post.title}</h3>
            <p class="post-excerpt">${post.content}</p>
            ${post.image ? `<img src="${post.image}" style="max-width: 100%; border-radius: 15px; margin-top: 1rem;">` : ''}
        </div>
        <div class="post-footer">
            <button class="action-btn" onclick="toggleReplies(this)">
                <span class="icon">💬</span>
                <span>0 respuestas</span>
            </button>
            <button class="action-btn like-btn">
                <span class="icon">🤍</span>
                <span>0 me gusta</span>
            </button>
            <button class="action-btn save-btn">
                <span class="icon">🔖</span>
                <span>Guardar</span>
            </button>
            <button class="action-btn share-btn" onclick="sharePost(this)">
                <span class="icon">🔗</span>
                <span>Compartir</span>
            </button>
        </div>
    `;
    
    postsList.insertBefore(postCard, postsList.firstChild);
    attachPostEventListeners(postCard);
}

// Attach event listeners to new posts
function attachPostEventListeners(postCard) {
    const likeBtn = postCard.querySelector('.like-btn');
    const saveBtn = postCard.querySelector('.save-btn');
    
    if (likeBtn) {
        likeBtn.addEventListener('click', function() {
            const icon = this.querySelector('.icon');
            const text = this.querySelector('span:last-child');
            
            if (icon.textContent === '🤍') {
                icon.textContent = '❤️';
                const count = parseInt(text.textContent.match(/\d+/)[0]) + 1;
                text.textContent = `${count} me gusta`;
                this.style.color = '#f48fb1';
            } else {
                icon.textContent = '🤍';
                const count = parseInt(text.textContent.match(/\d+/)[0]) - 1;
                text.textContent = `${count} me gusta`;
                this.style.color = '';
            }
        });
    }
    
    if (saveBtn) {
        saveBtn.addEventListener('click', function() {
            const icon = this.querySelector('.icon');
            const text = this.querySelector('span:last-child');
            
            if (text.textContent === 'Guardar') {
                icon.textContent = '✅';
                text.textContent = 'Guardado';
                this.style.color = '#4caf50';
                showNotification('Post guardado exitosamente');
            } else {
                icon.textContent = '🔖';
                text.textContent = 'Guardar';
                this.style.color = '';
            }
        });
    }
}

// Helper function
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Filter functionality
const filterButtons = document.querySelectorAll('.filter-btn');

filterButtons.forEach(button => {
    button.addEventListener('click', function() {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        
        const filter = this.getAttribute('data-filter');
        const posts = document.querySelectorAll('.post-card');
        
        posts.forEach(post => {
            const categoryBadge = post.querySelector('.category-badge');
            if (!categoryBadge) return;
            
            const postCategory = categoryBadge.textContent.toLowerCase();
            
            if (filter === 'all' || postCategory.includes(filter)) {
                post.style.display = 'block';
            } else {
                post.style.display = 'none';
            }
        });
    });
});

// Like buttons on existing posts
document.querySelectorAll('.like-btn').forEach(button => {
    button.addEventListener('click', function() {
        const icon = this.querySelector('.icon');
        const text = this.querySelector('span:last-child');
        
        if (icon.textContent === '🤍') {
            icon.textContent = '❤️';
            const count = parseInt(text.textContent.match(/\d+/)[0]) + 1;
            text.textContent = `${count} me gusta`;
            this.style.color = '#f48fb1';
        } else {
            icon.textContent = '🤍';
            const count = parseInt(text.textContent.match(/\d+/)[0]) - 1;
            text.textContent = `${count} me gusta`;
            this.style.color = '';
        }
    });
});

// Save buttons on existing posts
document.querySelectorAll('.save-btn').forEach(button => {
    button.addEventListener('click', function() {
        const icon = this.querySelector('.icon');
        const text = this.querySelector('span:last-child');
        
        if (text.textContent === 'Guardar') {
            icon.textContent = '✅';
            text.textContent = 'Guardado';
            this.style.color = '#4caf50';
            showNotification('Post guardado exitosamente');
        } else {
            icon.textContent = '🔖';
            text.textContent = 'Guardar';
            this.style.color = '';
        }
    });
});

// Reply forms
document.querySelectorAll('.reply-form').forEach(form => {
    const textarea = form.querySelector('textarea');
    const button = form.querySelector('.reply-btn');
    
    if (button) {
        button.addEventListener('click', function() {
            const replyText = textarea.value.trim();
            
            if (!replyText) {
                alert('Por favor, escribe una respuesta.');
                return;
            }
            
            const repliesContainer = form.parentElement;
            const newReply = document.createElement('div');
            newReply.className = 'reply';
            newReply.innerHTML = `
                <div class="reply-avatar">U</div>
                <div class="reply-content">
                    <div class="reply-header">
                        <span class="reply-author">Usuario</span>
                        <span class="reply-time">Justo ahora</span>
                    </div>
                    <p>${replyText}</p>
                    <div class="reply-actions">
                        <button class="reply-action-btn">❤️ 0</button>
                        <button class="reply-action-btn">↩️ Responder</button>
                    </div>
                </div>
            `;
            
            repliesContainer.insertBefore(newReply, form);
            textarea.value = '';
            
            const postCard = form.closest('.post-card');
            const replyCountBtn = postCard.querySelector('.action-btn:first-child span:last-child');
            const currentCount = parseInt(replyCountBtn.textContent.match(/\d+/)[0]);
            replyCountBtn.textContent = `${currentCount + 1} respuestas`;
            
            showNotification('Respuesta publicada');
        });
    }
});

// Pagination
document.querySelectorAll('.page-btn').forEach(button => {
    button.addEventListener('click', function() {
        document.querySelectorAll('.page-btn').forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        document.querySelector('.posts-list').scrollIntoView({ behavior: 'smooth' });
    });
});

// Header scroll effect
window.addEventListener('scroll', () => {
    const header = document.querySelector('.main-header');
    if (window.scrollY > 50) {
        header.style.padding = '0.5rem 5%';
    } else {
        header.style.padding = '1rem 5%';
    }
});

// Close search modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const searchModal = document.getElementById('searchModal');
        if (searchModal.classList.contains('active')) {
            toggleSearch();
        }
    }
});

console.log('Forum loaded successfully!');