// ========================================
// ErrorX Bot Documentation - JavaScript
// Standalone - No external dependencies
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    initNavbar();
    initSearch();
    initCategoryFilter();
    initSmoothScroll();
    initAnimations();
});

// ========================================
// Navbar Scroll Effect
// ========================================
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ========================================
// Advanced Search Functionality
// ========================================
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    
    if (!searchInput || !searchResults) return;
    
    const commandsData = buildSearchIndex();
    
    // Keyboard shortcut (Ctrl+K)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            searchInput.focus();
        }
        if (e.key === 'Escape') {
            searchResults.classList.remove('active');
            searchInput.blur();
            searchInput.value = '';
        }
    });
    
    // Search input handler
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        
        if (query.length < 2) {
            searchResults.classList.remove('active');
            return;
        }
        
        const results = searchCommands(commandsData, query);
        displaySearchResults(results, query);
    });
    
    // Close search when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            searchResults.classList.remove('active');
        }
    });
    
    // Focus effect
    searchInput.addEventListener('focus', () => {
        if (searchInput.value.length >= 2) {
            const results = searchCommands(commandsData, searchInput.value.toLowerCase().trim());
            displaySearchResults(results, searchInput.value.toLowerCase().trim());
        }
    });
}

// Build search index from the DOM
function buildSearchIndex() {
    const commands = [];
    const categories = document.querySelectorAll('.command-category');
    
    categories.forEach(category => {
        const categoryInfoEl = category.querySelector('.category-info h3');
        const categoryName = categoryInfoEl ? categoryInfoEl.textContent : 'Unknown';
        const categoryType = category.dataset.category;
        const commandItems = category.querySelectorAll('.command-item');
        
        commandItems.forEach(item => {
            const nameEl = item.querySelector('.command-name code');
            const aliasEl = item.querySelector('.command-name .alias');
            const descEl = item.querySelector('.command-desc');
            const usageEl = item.querySelector('.command-usage code');
            
            commands.push({
                name: nameEl ? nameEl.textContent : '',
                aliases: aliasEl ? aliasEl.textContent : '',
                description: descEl ? descEl.textContent : '',
                usage: usageEl ? usageEl.textContent : '',
                category: categoryName,
                categoryType: categoryType,
                element: item
            });
        });
    });
    
    return commands;
}

// Search commands with scoring
function searchCommands(commands, query) {
    const results = [];
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/);
    
    commands.forEach(cmd => {
        let score = 0;
        const searchText = `${cmd.name} ${cmd.aliases} ${cmd.description} ${cmd.category}`.toLowerCase();
        
        // Exact name match
        if (cmd.name.toLowerCase() === queryLower) {
            score += 100;
        }
        // Name starts with query
        else if (cmd.name.toLowerCase().startsWith(queryLower)) {
            score += 80;
        }
        // Name contains query
        else if (cmd.name.toLowerCase().includes(queryLower)) {
            score += 60;
        }
        
        // Alias match
        if (cmd.aliases.toLowerCase().includes(queryLower)) {
            score += 50;
        }
        
        // Category match
        if (cmd.category.toLowerCase().includes(queryLower)) {
            score += 40;
        }
        
        // Description match
        if (cmd.description.toLowerCase().includes(queryLower)) {
            score += 30;
        }
        
        // Multi-word search
        queryWords.forEach(word => {
            if (word.length >= 2 && searchText.includes(word)) {
                score += 10;
            }
        });
        
        if (score > 0) {
            results.push({ ...cmd, score });
        }
    });
    
    return results.sort((a, b) => b.score - a.score).slice(0, 10);
}

// Display search results as overlay
function displaySearchResults(results, query) {
    const searchResults = document.getElementById('searchResults');
    
    if (results.length === 0) {
        searchResults.innerHTML = `
            <div class="search-no-results">
                <p>No commands found for "${escapeHtml(query)}"</p>
                <p style="font-size: 0.85rem; margin-top: 0.5rem; opacity: 0.7;">Try searching for command names or categories</p>
            </div>
        `;
        searchResults.classList.add('active');
        return;
    }
    
    const html = results.map((result, index) => {
        const highlightedName = highlightMatch(result.name, query);
        const aliasText = result.aliases ? ` <span style="color: #666; font-size: 0.8rem;">(${escapeHtml(result.aliases)})</span>` : '';
        return `
            <div class="search-result-item" data-index="${index}">
                <div class="result-category">${escapeHtml(result.category)}</div>
                <div class="result-name"><code>${highlightedName}</code>${aliasText}</div>
                <div class="result-desc">${escapeHtml(result.description)}</div>
            </div>
        `;
    }).join('');
    
    searchResults.innerHTML = html;
    searchResults.classList.add('active');
    
    // Add click handlers
    searchResults.querySelectorAll('.search-result-item').forEach((item) => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            const result = results[index];
            scrollToCommand(result);
            searchResults.classList.remove('active');
            document.getElementById('searchInput').value = '';
        });
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Highlight matching text
function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const escaped = escapeHtml(text);
    const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
    return escaped.replace(regex, '<span class="highlight-match">$1</span>');
}

// Escape regex special characters
function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Scroll to command and highlight
function scrollToCommand(result) {
    // Show all categories
    const allCategories = document.querySelectorAll('.command-category');
    allCategories.forEach(cat => cat.classList.remove('hidden'));
    
    // Reset filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === 'all') {
            btn.classList.add('active');
        }
    });
    
    // Scroll to the element
    const element = result.element;
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Highlight effect
        element.style.transition = 'all 0.3s ease';
        element.style.boxShadow = '0 0 30px rgba(245, 197, 24, 0.6)';
        element.style.borderColor = '#f5c518';
        element.style.background = 'rgba(245, 197, 24, 0.1)';
        
        setTimeout(() => {
            element.style.boxShadow = '';
            element.style.borderColor = '';
            element.style.background = '';
        }, 2500);
    }
}

// ========================================
// Category Filter
// ========================================
function initCategoryFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const categories = document.querySelectorAll('.command-category');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.dataset.category;
            
            // Filter categories with animation
            categories.forEach(cat => {
                if (filter === 'all' || cat.dataset.category === filter) {
                    cat.classList.remove('hidden');
                    cat.style.animation = 'fadeInUp 0.4s ease';
                } else {
                    cat.classList.add('hidden');
                }
            });
        });
    });
}

// ========================================
// Smooth Scroll for Anchor Links
// ========================================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ========================================
// Scroll Animations
// ========================================
function initAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
                entry.target.style.opacity = '1';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    document.querySelectorAll('.feature-card, .command-category').forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
    
    // Hover effects for command items
    document.querySelectorAll('.command-item').forEach(item => {
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateX(8px)';
        });
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translateX(0)';
        });
    });
}

console.log('%c ErrorX Documentation ', 'background: #f5c518; color: #000; font-size: 20px; font-weight: bold; padding: 10px;');
console.log('%c Made with love by ErrorX Development ', 'color: #a0a0a0; font-size: 12px;');
