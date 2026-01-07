// Matches Management Module
class MatchesManager {
    constructor() {
        this.apiBaseUrl = '/api';
        this.cache = new Map();
        this.cacheDuration = 5 * 60 * 1000; // 5 minutes
    }
    
    async fetchMatches(dateType) {
        // Check cache first
        const cached = this.getFromCache(dateType);
        if (cached) {
            return cached;
        }
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/matches/${dateType}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            // Cache the data
            this.saveToCache(dateType, data);
            
            return data;
        } catch (error) {
            console.error(`Error fetching ${dateType} matches:`, error);
            
            // Return mock data if API fails
            return this.getMockMatches(dateType);
        }
    }
    
    async fetchMatchDetails(matchId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/matches/details/${matchId}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error(`Error fetching match details for ${matchId}:`, error);
            return this.getMockMatchDetails(matchId);
        }
    }
    
    getFromCache(key) {
        const cached = this.cache.get(key);
        
        if (cached && Date.now() - cached.timestamp < this.cacheDuration) {
            return cached.data;
        }
        
        // Remove expired cache
        this.cache.delete(key);
        return null;
    }
    
    saveToCache(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }
    
    clearCache() {
        this.cache.clear();
    }
    
    getMockMatches(dateType) {
        // Generate mock matches based on date type
        const mockMatches = [];
        const matchCount = Math.floor(Math.random() * 6) + 3; // 3-8 matches
        
        for (let i = 0; i < matchCount; i++) {
            mockMatches.push(this.generateMockMatch(dateType, i));
        }
        
        return {
            success: true,
            data: mockMatches,
            timestamp: new Date().toISOString()
        };
    }
    
    generateMockMatch(dateType, index) {
        const leagues = [
            'Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1',
            'Champions League', 'Europa League', 'FA Cup', 'Copa del Rey'
        ];
        
        const teams = [
            { name: 'Manchester United', code: 'MUN' },
            { name: 'Liverpool', code: 'LIV' },
            { name: 'Manchester City', code: 'MCI' },
            { name: 'Chelsea', code: 'CHE' },
            { name: 'Arsenal', code: 'ARS' },
            { name: 'Tottenham', code: 'TOT' },
            { name: 'Real Madrid', code: 'RMA' },
            { name: 'Barcelona', code: 'BAR' },
            { name: 'Atletico Madrid', code: 'ATM' },
            { name: 'Bayern Munich', code: 'BAY' },
            { name: 'Borussia Dortmund', code: 'BVB' },
            { name: 'Paris Saint-Germain', code: 'PSG' },
            { name: 'Juventus', code: 'JUV' },
            { name: 'AC Milan', code: 'MIL' },
            { name: 'Inter Milan', code: 'INT' }
        ];
        
        const getRandomTeam = () => teams[Math.floor(Math.random() * teams.length)];
        
        let homeTeam = getRandomTeam();
        let awayTeam = getRandomTeam();
        
        // Ensure different teams
        while (awayTeam.code === homeTeam.code) {
            awayTeam = getRandomTeam();
        }
        
        // Determine status based on date type
        let status, time;
        const now = new Date();
        
        switch(dateType) {
            case 'yesterday':
                status = 'finished';
                time = new Date(now.getTime() - 86400000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                break;
            case 'tomorrow':
                status = 'upcoming';
                time = new Date(now.getTime() + 86400000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                break;
            default: // today
                status = Math.random() > 0.5 ? 'live' : 'upcoming';
                time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        
        // Generate score based on status
        let score;
        if (status === 'finished') {
            score = `${Math.floor(Math.random() * 5)}-${Math.floor(Math.random() * 5)}`;
        } else if (status === 'live') {
            score = `${Math.floor(Math.random() * 3)}-${Math.floor(Math.random() * 3)}`;
        } else {
            score = 'VS';
        }
        
        return {
            id: `match_${dateType}_${index}`,
            homeTeam: homeTeam.name,
            awayTeam: awayTeam.name,
            homeCode: homeTeam.code,
            awayCode: awayTeam.code,
            league: leagues[Math.floor(Math.random() * leagues.length)],
            status: status,
            time: time,
            score: score,
            venue: this.getRandomVenue(),
            date: new Date().toLocaleDateString(),
            stats: {
                possessionHome: `${Math.floor(Math.random() * 30) + 40}%`,
                possessionAway: `${Math.floor(Math.random() * 30) + 40}%`,
                shotsHome: Math.floor(Math.random() * 20) + 5,
                shotsAway: Math.floor(Math.random() * 20) + 5,
                cornersHome: Math.floor(Math.random() * 8) + 2,
                cornersAway: Math.floor(Math.random() * 8) + 2,
                foulsHome: Math.floor(Math.random() * 15) + 5,
                foulsAway: Math.floor(Math.random() * 15) + 5
            }
        };
    }
    
    getRandomVenue() {
        const venues = [
            'Old Trafford', 'Anfield', 'Etihad Stadium', 'Stamford Bridge',
            'Emirates Stadium', 'Tottenham Hotspur Stadium', 'Santiago Bernabéu',
            'Camp Nou', 'Wanda Metropolitano', 'Allianz Arena', 'Signal Iduna Park',
            'Parc des Princes', 'Juventus Stadium', 'San Siro', 'Maracanã'
        ];
        
        return venues[Math.floor(Math.random() * venues.length)];
    }
    
    getMockMatchDetails(matchId) {
        return {
            success: true,
            data: {
                id: matchId,
                ...this.generateMockMatch('today', 1),
                timeline: [
                    { minute: '15', event: 'goal', team: 'home', player: 'Player 1' },
                    { minute: '32', event: 'yellow_card', team: 'away', player: 'Player 2' },
                    { minute: '45+1', event: 'goal', team: 'away', player: 'Player 3' },
                    { minute: '67', event: 'substitution', team: 'home', player: 'Player 4 → Player 5' },
                    { minute: '78', event: 'goal', team: 'home', player: 'Player 6' }
                ],
                lineups: {
                    home: ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6'],
                    away: ['Player A', 'Player B', 'Player C', 'Player D', 'Player E', 'Player F']
                }
            }
        };
    }
    
    formatMatchTime(dateTimeString) {
        const date = new Date(dateTimeString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    formatMatchDate(dateTimeString) {
        const date = new Date(dateTimeString);
        return date.toLocaleDateString([], { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }
}

// Initialize matches manager
const matchesManager = new MatchesManager();
window.matchesManager = matchesManager;

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MatchesManager };
}