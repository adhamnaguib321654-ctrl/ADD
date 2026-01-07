// Main Application Controller
class FootballApp {
    constructor() {
        this.currentPage = 'today';
        this.currentLanguage = 'en';
        this.matchesData = {
            yesterday: [],
            today: [],
            tomorrow: []
        };
        this.isLoading = false;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateCurrentDate();
        this.setInitialLanguage();
        this.loadMatches();
        
        // Simulate content loading
        setTimeout(() => {
            this.hideLoadingScreen();
        }, 1500);
    }
    
    setupEventListeners() {
        // Navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleNavigation(e));
        });
        
        // Language switcher
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleLanguageChange(e));
        });
        
        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => this.refreshMatches());
        
        // Modal close button
        document.querySelector('.close-modal').addEventListener('click', () => this.closeModal());
        
        // Close modal when clicking outside
        document.getElementById('matchModal').addEventListener('click', (e) => {
            if (e.target.id === 'matchModal') {
                this.closeModal();
            }
        });
        
        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }
    
    handleNavigation(event) {
        const page = event.currentTarget.dataset.page;
        
        // Update active button
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.currentTarget.classList.add('active');
        
        // Update current page
        this.currentPage = page;
        
        // Update page title
        this.updatePageTitle();
        
        // Load matches for the selected page
        this.loadMatches();
        
        // Smooth scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    updatePageTitle() {
        const titleElement = document.getElementById('pageTitle');
        const titles = {
            yesterday: 'yesterdayMatches',
            today: 'todayMatches',
            tomorrow: 'tomorrowMatches'
        };
        
        titleElement.setAttribute('data-i18n', titles[this.currentPage]);
        this.updateTextContent(titleElement);
    }
    
    handleLanguageChange(event) {
        const lang = event.currentTarget.dataset.lang;
        
        if (this.currentLanguage === lang) return;
        
        // Update active language button
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.currentTarget.classList.add('active');
        
        // Update language
        this.currentLanguage = lang;
        
        // Update HTML direction for RTL
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = lang;
        
        // Update all translatable text
        this.updateAllTextContent();
        
        // Save language preference
        localStorage.setItem('90plus-language', lang);
    }
    
    setInitialLanguage() {
        const savedLang = localStorage.getItem('90plus-language') || 'en';
        const langBtn = document.querySelector(`.lang-btn[data-lang="${savedLang}"]`);
        
        if (langBtn) {
            langBtn.click();
        }
    }
    
    updateAllTextContent() {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            this.updateTextContent(element);
        });
        
        // Update current date format
        this.updateCurrentDate();
    }
    
    updateTextContent(element) {
        const key = element.getAttribute('data-i18n');
        const translation = translations[this.currentLanguage][key] || key;
        
        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
            element.placeholder = translation;
        } else {
            element.textContent = translation;
        }
    }
    
    updateCurrentDate() {
        const dateElement = document.getElementById('currentDate');
        const now = new Date();
        
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        if (this.currentLanguage === 'ar') {
            dateElement.textContent = now.toLocaleDateString('ar-SA', options);
        } else {
            dateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }
    
    async loadMatches() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        const matchesContainer = document.getElementById('matchesContainer');
        const noMatchesElement = document.getElementById('noMatches');
        
        // Show loading state
        matchesContainer.innerHTML = '';
        noMatchesElement.classList.add('hidden');
        
        try {
            // In production, this would be a real API call
            // For now, we'll use mock data
            const mockMatches = this.generateMockMatches();
            
            if (mockMatches.length > 0) {
                this.displayMatches(mockMatches);
            } else {
                noMatchesElement.classList.remove('hidden');
            }
            
            // Update last update time
            this.updateLastUpdateTime();
        } catch (error) {
            console.error('Error loading matches:', error);
            this.showError('Failed to load matches. Please try again.');
        } finally {
            this.isLoading = false;
        }
    }
    
    displayMatches(matches) {
        const container = document.getElementById('matchesContainer');
        container.innerHTML = '';
        
        matches.forEach(match => {
            const matchCard = this.createMatchCard(match);
            container.appendChild(matchCard);
        });
    }
    
    createMatchCard(match) {
        const card = document.createElement('div');
        card.className = 'match-card';
        card.dataset.matchId = match.id;
        
        const statusClass = this.getStatusClass(match.status);
        const statusText = this.getStatusText(match.status);
        const matchTime = this.formatMatchTime(match.time, match.status);
        
        card.innerHTML = `
            <div class="match-header">
                <div class="league-info">
                    <div class="league-logo">⚽</div>
                    <span class="league-name">${match.league}</span>
                </div>
                <span class="match-status ${statusClass}">${statusText}</span>
            </div>
            
            <div class="match-teams">
                <div class="team home-team">
                    <div class="team-logo">${match.homeLogo || '🏠'}</div>
                    <span class="team-name">${match.homeTeam}</span>
                </div>
                
                <div class="score-container">
                    <div class="match-time">${matchTime}</div>
                    <div class="score">${match.score || 'VS'}</div>
                </div>
                
                <div class="team away-team">
                    <div class="team-logo">${match.awayLogo || '✈️'}</div>
                    <span class="team-name">${match.awayTeam}</span>
                </div>
            </div>
            
            <div class="match-details">
                <div class="venue">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${match.venue}</span>
                </div>
                <div class="view-details">
                    <span data-i18n="viewDetails">View Details</span>
                    <i class="fas fa-arrow-right"></i>
                </div>
            </div>
        `;
        
        // Add click event
        card.addEventListener('click', () => this.showMatchDetails(match));
        
        // Update translations
        setTimeout(() => {
            card.querySelectorAll('[data-i18n]').forEach(element => {
                this.updateTextContent(element);
            });
        }, 100);
        
        return card;
    }
    
    getStatusClass(status) {
        switch(status) {
            case 'live': return 'status-live';
            case 'finished': return 'status-finished';
            default: return 'status-upcoming';
        }
    }
    
    getStatusText(status) {
        const translations = {
            live: { en: 'LIVE', ar: 'مباشر' },
            finished: { en: 'FT', ar: 'انتهى' },
            upcoming: { en: 'UPCOMING', ar: 'قادم' }
        };
        return translations[status]?.[this.currentLanguage] || status;
    }
    
    formatMatchTime(time, status) {
        if (status === 'live') {
            return translations[this.currentLanguage].live || 'LIVE';
        }
        if (status === 'finished') {
            return translations[this.currentLanguage].finished || 'FT';
        }
        return time;
    }
    
    showMatchDetails(match) {
        const modal = document.getElementById('matchModal');
        const detailContainer = document.getElementById('matchDetail');
        
        detailContainer.innerHTML = `
            <div class="match-detail-header">
                <h3>${match.homeTeam} vs ${match.awayTeam}</h3>
                <div class="match-detail-league">
                    <span>${match.league}</span>
                    <span class="match-detail-status ${this.getStatusClass(match.status)}">
                        ${this.getStatusText(match.status)}
                    </span>
                </div>
            </div>
            
            <div class="match-detail-score">
                <div class="detail-team home">
                    <div class="detail-team-logo">${match.homeLogo || '🏠'}</div>
                    <h4>${match.homeTeam}</h4>
                </div>
                <div class="detail-score">
                    <span class="score-large">${match.score || 'VS'}</span>
                    <span class="match-time">${this.formatMatchTime(match.time, match.status)}</span>
                </div>
                <div class="detail-team away">
                    <div class="detail-team-logo">${match.awayLogo || '✈️'}</div>
                    <h4>${match.awayTeam}</h4>
                </div>
            </div>
            
            <div class="match-detail-info">
                <div class="info-row">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${match.venue}</span>
                </div>
                <div class="info-row">
                    <i class="far fa-calendar-alt"></i>
                    <span>${match.date}</span>
                </div>
                <div class="info-row">
                    <i class="far fa-clock"></i>
                    <span>${match.time}</span>
                </div>
            </div>
            
            <div class="match-detail-stats">
                <h4 data-i18n="matchStats">Match Statistics</h4>
                <div class="stats-grid">
                    <div class="stat-item">
                        <span class="stat-value">${match.stats?.possessionHome || '52%'}</span>
                        <span class="stat-label" data-i18n="possession">Possession</span>
                        <span class="stat-value">${match.stats?.possessionAway || '48%'}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value">${match.stats?.shotsHome || '15'}</span>
                        <span class="stat-label" data-i18n="shots">Shots</span>
                        <span class="stat-value">${match.stats?.shotsAway || '10'}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value">${match.stats?.cornersHome || '6'}</span>
                        <span class="stat-label" data-i18n="corners">Corners</span>
                        <span class="stat-value">${match.stats?.cornersAway || '4'}</span>
                    </div>
                </div>
            </div>
        `;
        
        // Update translations in modal
        setTimeout(() => {
            detailContainer.querySelectorAll('[data-i18n]').forEach(element => {
                this.updateTextContent(element);
            });
        }, 100);
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    closeModal() {
        const modal = document.getElementById('matchModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    refreshMatches() {
        const refreshBtn = document.getElementById('refreshBtn');
        refreshBtn.classList.add('refreshing');
        
        setTimeout(() => {
            this.loadMatches();
            refreshBtn.classList.remove('refreshing');
            
            // Show success message
            this.showNotification(
                translations[this.currentLanguage].matchesUpdated || 'Matches updated successfully',
                'success'
            );
        }, 1000);
    }
    
    updateLastUpdateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString(this.currentLanguage === 'ar' ? 'ar-SA' : 'en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        document.getElementById('lastUpdateTime').textContent = timeString;
    }
    
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.classList.add('hidden');
        
        // Show main content
        document.querySelector('.container').style.opacity = '1';
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#00ff88' : '#ff3333'};
            color: #0a0a0a;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            font-weight: 600;
            z-index: 3000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        `;
        
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    showError(message) {
        this.showNotification(message, 'error');
    }
    
    generateMockMatches() {
        const leagues = [
            'Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1',
            'Champions League', 'Europa League', 'World Cup Qualifiers'
        ];
        
        const teams = [
            { name: 'Manchester United', logo: '🔴' },
            { name: 'Liverpool', logo: '🔴' },
            { name: 'Real Madrid', logo: '⚪' },
            { name: 'Barcelona', logo: '🔵🔴' },
            { name: 'Bayern Munich', logo: '🔴' },
            { name: 'Paris Saint-Germain', logo: '🔵' },
            { name: 'Juventus', logo: '⚫⚪' },
            { name: 'AC Milan', logo: '🔴⚫' },
            { name: 'Chelsea', logo: '🔵' },
            { name: 'Arsenal', logo: '🔴' }
        ];
        
        const venues = [
            'Old Trafford', 'Anfield', 'Santiago Bernabéu', 'Camp Nou',
            'Allianz Arena', 'Parc des Princes', 'San Siro', 'Stamford Bridge'
        ];
        
        const matches = [];
        const matchCount = Math.floor(Math.random() * 8) + 4; // 4-11 matches
        
        for (let i = 0; i < matchCount; i++) {
            const homeTeam = teams[Math.floor(Math.random() * teams.length)];
            let awayTeam;
            do {
                awayTeam = teams[Math.floor(Math.random() * teams.length)];
            } while (awayTeam.name === homeTeam.name);
            
            const statuses = ['upcoming', 'live', 'finished'];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            
            const match = {
                id: `match_${i + 1}`,
                homeTeam: homeTeam.name,
                awayTeam: awayTeam.name,
                homeLogo: homeTeam.logo,
                awayLogo: awayTeam.logo,
                league: leagues[Math.floor(Math.random() * leagues.length)],
                venue: venues[Math.floor(Math.random() * venues.length)],
                status: status,
                date: new Date().toLocaleDateString(),
                time: `${Math.floor(Math.random() * 23)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
                score: status === 'upcoming' ? 'VS' : `${Math.floor(Math.random() * 5)}-${Math.floor(Math.random() * 5)}`,
                stats: {
                    possessionHome: `${Math.floor(Math.random() * 30) + 40}%`,
                    possessionAway: `${Math.floor(Math.random() * 30) + 40}%`,
                    shotsHome: Math.floor(Math.random() * 20) + 5,
                    shotsAway: Math.floor(Math.random() * 20) + 5,
                    cornersHome: Math.floor(Math.random() * 8) + 2,
                    cornersAway: Math.floor(Math.random() * 8) + 2
                }
            };
            
            matches.push(match);
        }
        
        return matches;
    }
}

// Translations
const translations = {
    en: {
        loading: "Loading matches...",
        tagline: "Professional Football Live",
        yesterday: "Yesterday",
        today: "Today",
        tomorrow: "Tomorrow",
        lastUpdate: "Last update:",
        todayMatches: "Today's Matches",
        yesterdayMatches: "Yesterday's Matches",
        tomorrowMatches: "Tomorrow's Matches",
        refresh: "Refresh",
        noMatches: "No matches available",
        noMatchesDesc: "Check back later for upcoming matches",
        viewDetails: "View Details",
        live: "LIVE",
        finished: "FT",
        upcoming: "UPCOMING",
        matchStats: "Match Statistics",
        possession: "Possession",
        shots: "Shots",
        corners: "Corners",
        matchesUpdated: "Matches updated successfully",
        footerTagline: "Live Football Scores & Updates",
        copyright: "2024 90+ Football",
        rights: "All rights reserved",
        serverStatus: "Server Status:",
        online: "Online"
    },
    ar: {
        loading: "جاري تحميل المباريات...",
        tagline: "بث مباشر لكرة القدم المحترفة",
        yesterday: "أمس",
        today: "اليوم",
        tomorrow: "غدًا",
        lastUpdate: "آخر تحديث:",
        todayMatches: "مباريات اليوم",
        yesterdayMatches: "مباريات الأمس",
        tomorrowMatches: "مباريات الغد",
        refresh: "تحديث",
        noMatches: "لا توجد مباريات متاحة",
        noMatchesDesc: "تفقد لاحقًا لمشاهدة المباريات القادمة",
        viewDetails: "عرض التفاصيل",
        live: "مباشر",
        finished: "انتهت",
        upcoming: "قادمة",
        matchStats: "إحصائيات المباراة",
        possession: "الاستحواذ",
        shots: "التسديدات",
        corners: "الركنيات",
        matchesUpdated: "تم تحديث المباريات بنجاح",
        footerTagline: "نتائج كرة القدم المباشرة والتحديثات",
        copyright: "2024 90+ كرة القدم",
        rights: "جميع الحقوق محفوظة",
        serverStatus: "حالة الخادم:",
        online: "متصل"
    }
};

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FootballApp();
    
    // Add CSS for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .notification {
            font-family: 'Montserrat', sans-serif;
        }
    `;
    document.head.appendChild(style);
});