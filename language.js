// Language Management Module
class LanguageManager {
    constructor() {
        this.currentLang = 'en';
        this.translations = translations;
    }
    
    init() {
        this.loadSavedLanguage();
        this.applyLanguage();
    }
    
    loadSavedLanguage() {
        const savedLang = localStorage.getItem('90plus-language');
        if (savedLang && this.translations[savedLang]) {
            this.currentLang = savedLang;
        }
    }
    
    applyLanguage() {
        // Set HTML direction
        document.documentElement.dir = this.currentLang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = this.currentLang;
        
        // Update all translatable elements
        this.updateAllElements();
        
        // Update date formats
        this.updateDates();
    }
    
    switchLanguage(lang) {
        if (!this.translations[lang]) {
            console.error(`Language ${lang} not supported`);
            return;
        }
        
        this.currentLang = lang;
        localStorage.setItem('90plus-language', lang);
        this.applyLanguage();
        
        // Dispatch custom event
        const event = new CustomEvent('languageChanged', { detail: { language: lang } });
        document.dispatchEvent(event);
    }
    
    updateAllElements() {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            this.updateElement(element);
        });
    }
    
    updateElement(element) {
        const key = element.getAttribute('data-i18n');
        const translation = this.translations[this.currentLang][key];
        
        if (translation) {
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = translation;
            } else {
                element.textContent = translation;
            }
        }
    }
    
    updateDates() {
        // Update any date elements
        const dateElements = document.querySelectorAll('.date-element');
        dateElements.forEach(element => {
            const date = new Date(element.dataset.date);
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            };
            
            element.textContent = date.toLocaleDateString(
                this.currentLang === 'ar' ? 'ar-SA' : 'en-US',
                options
            );
        });
    }
    
    getTranslation(key, params = {}) {
        let translation = this.translations[this.currentLang][key] || key;
        
        // Replace parameters
        Object.keys(params).forEach(param => {
            translation = translation.replace(`{${param}}`, params[param]);
        });
        
        return translation;
    }
}

// Initialize language manager
const languageManager = new LanguageManager();
languageManager.init();

// Export for use in other modules
window.languageManager = languageManager;