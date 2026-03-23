// ==================== CONFIGURATION ====================
const API_BASE_URL = 'http://localhost:3000/api';

// État global
let currentArticles = [];
let currentPage = 1;
let articlesPerPage = 6;
let currentFilters = {
    category: '',
    author: '',
    searchQuery: ''
};

// ==================== INITIALISATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initEventListeners();
    checkApiStatus();
    loadArticles();
    loadCategoriesAndAuthors();
});

// ==================== NAVIGATION ====================
function initNavigation() {
    // Navigation latérale
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            
            // Activer le bon lien
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Afficher la bonne section
            sections.forEach(s => s.classList.remove('active'));
            const targetSection = document.getElementById(`${section}-section`);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
    
    // Bouton "Voir tout" dans le dashboard
    const viewAllBtn = document.getElementById('viewAllArticles');
    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', () => {
            // Activer la section articles
            document.querySelector('.nav-item[data-section="articles"]').click();
        });
    }
    
    // Bouton "Nouvel article" dans la section articles
    const createArticleBtn = document.getElementById('createArticleBtn');
    if (createArticleBtn) {
        createArticleBtn.addEventListener('click', () => {
            // Activer la section création
            document.querySelector('.nav-item[data-section="create"]').click();
            resetForm();
        });
    }
}

// ==================== ÉVÉNEMENTS ====================
function initEventListeners() {
    // Formulaire
    const blogForm = document.getElementById('blogForm');
    if (blogForm) {
        blogForm.addEventListener('submit', handleFormSubmit);
    }
    
    const cancelFormBtn = document.getElementById('cancelFormBtn');
    if (cancelFormBtn) {
        cancelFormBtn.addEventListener('click', () => {
            document.querySelector('.nav-item[data-section="articles"]').click();
            resetForm();
        });
    }
    
    // Recherche
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 500));
    }
    
    // Filtres
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', applyFilters);
    }
    
    const authorFilter = document.getElementById('authorFilter');
    if (authorFilter) {
        authorFilter.addEventListener('change', applyFilters);
    }
    
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', resetFilters);
    }
    
    // Copy buttons for API docs
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const endpoint = btn.dataset.endpoint;
            const fullUrl = `http://localhost:3000${endpoint}`;
            navigator.clipboard.writeText(fullUrl);
            showToast('URL copiée !', 'success');
        });
    });
}

// ==================== API STATUS ====================
async function checkApiStatus() {
    const statusDot = document.getElementById('apiStatusDot');
    const statusText = document.getElementById('apiStatusText');
    
    try {
        const response = await fetch('http://localhost:3000/health');
        if (response.ok) {
            statusDot.classList.remove('offline');
            statusText.textContent = 'API connectée';
            showToast('API connectée avec succès', 'success');
        } else {
            throw new Error('API non disponible');
        }
    } catch (error) {
        statusDot.classList.add('offline');
        statusText.textContent = 'API hors ligne';
        showToast('⚠️ API hors ligne - Vérifiez que le serveur est démarré', 'error');
    }
}

// ==================== CHARGEMENT DES ARTICLES ====================
async function loadArticles() {
    try {
        let url = `${API_BASE_URL}/articles`;
        const params = new URLSearchParams();
        
        if (currentFilters.category) params.append('categorie', currentFilters.category);
        if (currentFilters.author) params.append('auteur', currentFilters.author);
        
        if (params.toString()) {
            url += `?${params.toString()}`;
        }
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Erreur lors du chargement');
        
        const data = await response.json();
        currentArticles = data.data.articles || data.data || [];
        
        // Mettre à jour les compteurs
        updateStats();
        updateDashboard();
        displayArticles();
        updatePagination();
        
        // Mettre à jour le badge de navigation
        const navBadge = document.getElementById('navArticlesCount');
        if (navBadge) navBadge.textContent = currentArticles.length;
        
    } catch (error) {
        console.error('Erreur:', error);
        showToast('Erreur de chargement des articles', 'error');
    }
}

// ==================== AFFICHAGE DES ARTICLES ====================
function displayArticles() {
    const container = document.getElementById('articlesGrid');
    if (!container) return;
    
    let filteredArticles = [...currentArticles];
    
    // Appliquer la recherche
    if (currentFilters.searchQuery) {
        const query = currentFilters.searchQuery.toLowerCase();
        filteredArticles = filteredArticles.filter(article => 
            article.titre.toLowerCase().includes(query) ||
            article.contenu.toLowerCase().includes(query)
        );
    }
    
    // Pagination
    const start = (currentPage - 1) * articlesPerPage;
    const paginatedArticles = filteredArticles.slice(start, start + articlesPerPage);
    
    if (paginatedArticles.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>Aucun article trouvé</p>
                <button onclick="document.querySelector('.nav-item[data-section=\'create\']').click()" 
                        class="btn-primary-glow" style="margin-top: 16px;">
                    <i class="fas fa-plus"></i> Créer un article
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = paginatedArticles.map(article => `
        <div class="article-card-modern" onclick="viewArticle(${article.id})">
            <div class="article-image-placeholder">
                <i class="fas fa-file-alt" style="font-size: 3rem; color: #6366f1; opacity: 0.5;"></i>
                <span class="article-category-tag">${escapeHtml(article.categorie || 'Non catégorisé')}</span>
            </div>
            <div class="article-content-modern">
                <h3 class="article-title-modern">${escapeHtml(article.titre)}</h3>
                <p class="article-excerpt">${escapeHtml(article.contenu.substring(0, 100))}...</p>
                <div class="article-meta-modern">
                    <span><i class="fas fa-user"></i> ${escapeHtml(article.auteur)}</span>
                    <span><i class="fas fa-calendar"></i> ${formatDate(article.date)}</span>
                </div>
                ${article.tags && article.tags.length ? `
                    <div class="article-tags">
                        ${article.tags.map(tag => `<span class="tag">#${escapeHtml(tag)}</span>`).join('')}
                    </div>
                ` : ''}
                <div class="article-actions-modern" onclick="event.stopPropagation()">
                    <button class="btn-icon" onclick="editArticle(${article.id})">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn-icon" onclick="deleteArticle(${article.id})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// ==================== TABLEAU DE BORD ====================
function updateStats() {
    const totalArticles = currentArticles.length;
    const uniqueCategories = [...new Set(currentArticles.map(a => a.categorie))];
    const uniqueAuthors = [...new Set(currentArticles.map(a => a.auteur))];
    
    document.getElementById('totalArticles').textContent = totalArticles;
    document.getElementById('totalCategories').textContent = uniqueCategories.length;
    document.getElementById('totalAuthors').textContent = uniqueAuthors.length;
    document.getElementById('recentActivity').textContent = totalArticles;
}

function updateDashboard() {
    // Derniers articles
    const recentList = document.getElementById('recentArticlesList');
    if (recentList) {
        const recentArticles = [...currentArticles].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        ).slice(0, 5);
        
        recentList.innerHTML = recentArticles.map(article => `
            <div class="recent-item">
                <div class="recent-info">
                    <h4>${escapeHtml(article.titre)}</h4>
                    <p>par ${escapeHtml(article.auteur)}</p>
                </div>
                <div class="recent-date">${formatDate(article.date)}</div>
            </div>
        `).join('');
        
        if (recentArticles.length === 0) {
            recentList.innerHTML = '<p style="color: #6b7280;">Aucun article pour le moment</p>';
        }
    }
    
    // Top catégories
    const categoriesList = document.getElementById('topCategories');
    if (categoriesList) {
        const categoryCount = {};
        currentArticles.forEach(article => {
            const cat = article.categorie || 'Non catégorisé';
            categoryCount[cat] = (categoryCount[cat] || 0) + 1;
        });
        
        const topCategories = Object.entries(categoryCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
        
        categoriesList.innerHTML = topCategories.map(([cat, count]) => `
            <div class="recent-item">
                <span>${escapeHtml(cat)}</span>
                <span style="color: #6366f1;">${count} article${count > 1 ? 's' : ''}</span>
            </div>
        `).join('');
        
        if (topCategories.length === 0) {
            categoriesList.innerHTML = '<p style="color: #6b7280;">Aucune catégorie</p>';
        }
    }
}

// ==================== STATISTIQUES AVANCÉES ====================
function updateAdvancedStats() {
    // Statistiques mensuelles
    const monthlyData = {};
    currentArticles.forEach(article => {
        const date = new Date(article.date);
        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[month] = (monthlyData[month] || 0) + 1;
    });
    
    const monthlyChart = document.getElementById('monthlyChart');
    if (monthlyChart) {
        const months = Object.keys(monthlyData).sort();
        const maxCount = Math.max(...Object.values(monthlyData), 1);
        
        monthlyChart.innerHTML = months.map(month => {
            const count = monthlyData[month];
            const percentage = (count / maxCount) * 100;
            return `
                <div class="chart-bar-item">
                    <div class="chart-bar-label">${month}</div>
                    <div class="chart-bar-fill">
                        <span style="width: ${percentage}%"></span>
                    </div>
                    <div class="chart-bar-value">${count}</div>
                </div>
            `;
        }).join('');
        
        if (months.length === 0) {
            monthlyChart.innerHTML = '<p style="color: #6b7280;">Aucune donnée</p>';
        }
    }
    
    // Catégories
    const categoryCount = {};
    currentArticles.forEach(article => {
        const cat = article.categorie || 'Non catégorisé';
        categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });
    
    const categoryChart = document.getElementById('categoryChart');
    if (categoryChart) {
        categoryChart.innerHTML = Object.entries(categoryCount)
            .sort((a, b) => b[1] - a[1])
            .map(([cat, count]) => `
                <div class="recent-item">
                    <span>${escapeHtml(cat)}</span>
                    <span style="color: #6366f1;">${count} article${count > 1 ? 's' : ''}</span>
                </div>
            `).join('');
    }
    
    // Top auteurs
    const authorCount = {};
    currentArticles.forEach(article => {
        authorCount[article.auteur] = (authorCount[article.auteur] || 0) + 1;
    });
    
    const topAuthors = Object.entries(authorCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    const topAuthorsList = document.getElementById('topAuthorsList');
    if (topAuthorsList) {
        topAuthorsList.innerHTML = topAuthors.map(([author, count], index) => `
            <div class="author-rank-item">
                <span class="author-name">${index + 1}. ${escapeHtml(author)}</span>
                <span class="author-count">${count} article${count > 1 ? 's' : ''}</span>
            </div>
        `).join('');
    }
    
    // Tags populaires
    const tagCount = {};
    currentArticles.forEach(article => {
        if (article.tags) {
            article.tags.forEach(tag => {
                tagCount[tag] = (tagCount[tag] || 0) + 1;
            });
        }
    });
    
    const popularTags = Object.entries(tagCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    const popularTagsContainer = document.getElementById('popularTags');
    if (popularTagsContainer) {
        popularTagsContainer.innerHTML = popularTags.map(([tag, count]) => `
            <span class="tag-cloud-item" style="font-size: ${0.8 + count / 10}rem">
                #${escapeHtml(tag)} (${count})
            </span>
        `).join('');
    }
}

// ==================== CRUD OPERATIONS ====================
async function createArticle(articleData) {
    try {
        const response = await fetch(`${API_BASE_URL}/articles`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(articleData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erreur lors de la création');
        }
        
        showToast('✅ Article créé avec succès !', 'success');
        await loadArticles();
        updateAdvancedStats();
        
        // Rediriger vers la liste des articles
        document.querySelector('.nav-item[data-section="articles"]').click();
        
    } catch (error) {
        showToast('❌ ' + error.message, 'error');
    }
}

async function updateArticle(id, articleData) {
    try {
        const response = await fetch(`${API_BASE_URL}/articles/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(articleData)
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erreur lors de la modification');
        }
        
        showToast('✅ Article modifié avec succès !', 'success');
        await loadArticles();
        updateAdvancedStats();
        
        // Rediriger vers la liste des articles
        document.querySelector('.nav-item[data-section="articles"]').click();
        
    } catch (error) {
        showToast('❌ ' + error.message, 'error');
    }
}

async function deleteArticle(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/articles/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Erreur lors de la suppression');
        
        showToast('✅ Article supprimé avec succès !', 'success');
        await loadArticles();
        updateAdvancedStats();
        
    } catch (error) {
        showToast('❌ ' + error.message, 'error');
    }
}

// ==================== FORMULAIRE ====================
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('articleId').value;
    const articleData = {
        titre: document.getElementById('titre').value.trim(),
        contenu: document.getElementById('contenu').value.trim(),
        auteur: document.getElementById('auteur').value.trim(),
        categorie: document.getElementById('categorie').value.trim() || 'Non catégorisé',
        tags: document.getElementById('tags').value.split(',').map(tag => tag.trim()).filter(tag => tag)
    };
    
    // Validation
    if (!articleData.titre || articleData.titre.length < 3) {
        showToast('❌ Le titre doit avoir au moins 3 caractères', 'error');
        return;
    }
    
    if (!articleData.contenu || articleData.contenu.length < 10) {
        showToast('❌ Le contenu doit avoir au moins 10 caractères', 'error');
        return;
    }
    
    if (!articleData.auteur) {
        showToast('❌ L\'auteur est obligatoire', 'error');
        return;
    }
    
    if (id) {
        await updateArticle(id, articleData);
    } else {
        await createArticle(articleData);
    }
    
    resetForm();
}

function editArticle(id) {
    const article = currentArticles.find(a => a.id === id);
    if (!article) return;
    
    // Aller à la section création
    document.querySelector('.nav-item[data-section="create"]').click();
    
    // Remplir le formulaire
    document.getElementById('formSectionTitle').innerHTML = '<i class="fas fa-edit"></i> Modifier l\'article';
    document.getElementById('articleId').value = article.id;
    document.getElementById('titre').value = article.titre;
    document.getElementById('contenu').value = article.contenu;
    document.getElementById('auteur').value = article.auteur;
    document.getElementById('categorie').value = article.categorie || '';
    document.getElementById('tags').value = article.tags ? article.tags.join(', ') : '';
    
    // Changer le texte du bouton
    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Mettre à jour';
    }
    
    // Scroll vers le haut
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
    document.getElementById('formSectionTitle').innerHTML = '<i class="fas fa-feather-alt"></i> Nouvel article';
    document.getElementById('articleId').value = '';
    document.getElementById('titre').value = '';
    document.getElementById('contenu').value = '';
    document.getElementById('auteur').value = '';
    document.getElementById('categorie').value = '';
    document.getElementById('tags').value = '';
    
    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Publier l\'article';
    }
}

// ==================== FILTRES ET RECHERCHE ====================
async function loadCategoriesAndAuthors() {
    await loadArticles();
    
    const categories = [...new Set(currentArticles.map(a => a.categorie).filter(c => c))];
    const authors = [...new Set(currentArticles.map(a => a.auteur))];
    
    const categorySelect = document.getElementById('categoryFilter');
    const authorSelect = document.getElementById('authorFilter');
    
    if (categorySelect) {
        const currentValue = categorySelect.value;
        categorySelect.innerHTML = '<option value="">Toutes les catégories</option>' +
            categories.map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('');
        categorySelect.value = currentValue;
    }
    
    if (authorSelect) {
        const currentValue = authorSelect.value;
        authorSelect.innerHTML = '<option value="">Tous les auteurs</option>' +
            authors.map(auth => `<option value="${escapeHtml(auth)}">${escapeHtml(auth)}</option>`).join('');
        authorSelect.value = currentValue;
    }
}

function applyFilters() {
    currentFilters.category = document.getElementById('categoryFilter').value;
    currentFilters.author = document.getElementById('authorFilter').value;
    currentPage = 1;
    loadArticles();
}

function resetFilters() {
    document.getElementById('categoryFilter').value = '';
    document.getElementById('authorFilter').value = '';
    document.getElementById('searchInput').value = '';
    currentFilters = { category: '', author: '', searchQuery: '' };
    currentPage = 1;
    loadArticles();
}

function handleSearch() {
    const query = document.getElementById('searchInput').value;
    currentFilters.searchQuery = query;
    currentPage = 1;
    displayArticles();
}

// ==================== PAGINATION ====================
function updatePagination() {
    const container = document.getElementById('pagination');
    if (!container) return;
    
    let filteredCount = currentArticles.length;
    if (currentFilters.searchQuery) {
        const query = currentFilters.searchQuery.toLowerCase();
        filteredCount = currentArticles.filter(article => 
            article.titre.toLowerCase().includes(query) ||
            article.contenu.toLowerCase().includes(query)
        ).length;
    }
    
    const totalPages = Math.ceil(filteredCount / articlesPerPage);
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let pages = [];
    for (let i = 1; i <= Math.min(totalPages, 5); i++) {
        pages.push(i);
    }
    
    container.innerHTML = `
        <button class="page-btn" onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
            <i class="fas fa-chevron-left"></i>
        </button>
        ${pages.map(p => `
            <button class="page-btn ${p === currentPage ? 'active' : ''}" onclick="changePage(${p})">
                ${p}
            </button>
        `).join('')}
        <button class="page-btn" onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
            <i class="fas fa-chevron-right"></i>
        </button>
    `;
}

function changePage(page) {
    const totalPages = Math.ceil(currentArticles.length / articlesPerPage);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    displayArticles();
    updatePagination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== UTILITAIRES ====================
function viewArticle(id) {
    const article = currentArticles.find(a => a.id === id);
    if (article) {
        showToast(`📄 ${article.titre}`, 'info');
        // Optionnel: ouvrir un modal avec l'article complet
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return 'Date inconnue';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast toast-${type}`;
    toast.style.display = 'block';
    
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ==================== AJOUT DES STYLES POUR LES ÉLÉMENTS MANQUANTS ====================
// Ajouter les styles pour les éléments supplémentaires
const style = document.createElement('style');
style.textContent = `
    .empty-state {
        text-align: center;
        padding: 60px;
        color: #6b7280;
    }
    
    .empty-state i {
        font-size: 4rem;
        margin-bottom: 16px;
        opacity: 0.5;
    }
    
    .article-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 12px 0;
    }
    
    .tag {
        background: rgba(99, 102, 241, 0.1);
        padding: 4px 10px;
        border-radius: 20px;
        font-size: 0.7rem;
        color: #6366f1;
    }
    
    .toast {
        position: fixed;
        bottom: 30px;
        right: 30px;
        padding: 12px 24px;
        border-radius: 12px;
        color: white;
        z-index: 1000;
        display: none;
        animation: slideUp 0.3s ease;
        font-size: 0.9rem;
    }
    
    .toast-success {
        background: linear-gradient(135deg, #22c55e, #16a34a);
    }
    
    .toast-error {
        background: linear-gradient(135deg, #ef4444, #dc2626);
    }
    
    .toast-info {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
    }
    
    @keyframes slideUp {
        from {
            transform: translateY(100%);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    
    .page-btn {
        padding: 8px 14px;
        background: rgba(18, 18, 18, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 8px;
        color: #e0e0e0;
        cursor: pointer;
        transition: all 0.3s;
    }
    
    .page-btn:hover:not(:disabled) {
        border-color: #6366f1;
        color: #6366f1;
    }
    
    .page-btn.active {
        background: #6366f1;
        border-color: #6366f1;
        color: white;
    }
    
    .page-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
    
    .pagination {
        display: flex;
        justify-content: center;
        gap: 8px;
        margin-top: 32px;
    }
    
    .article-card-modern {
        cursor: pointer;
    }
`;
document.head.appendChild(style);

// ==================== EXPOSER LES FONCTIONS GLOBALES ====================
window.loadArticles = loadArticles;
window.editArticle = editArticle;
window.deleteArticle = deleteArticle;
window.viewArticle = viewArticle;
window.changePage = changePage;
window.applyFilters = applyFilters;
window.resetFilters = resetFilters;