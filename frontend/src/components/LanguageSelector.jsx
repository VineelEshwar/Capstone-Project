import { getTranslation } from '../translations'
import './LanguageSelector.css'

function LanguageSelector({ language, setLanguage }) {
    const languages = [
        { code: 'en', name: 'English', flag: '🇬🇧' },
        { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
        { code: 'kn', name: 'ಕನ್ನಡ', flag: '🇮🇳' }
    ]

    return (
        <div className="language-selector">
            {languages.map(lang => (
                <button
                    key={lang.code}
                    className={`lang-btn ${language === lang.code ? 'active' : ''}`}
                    onClick={() => setLanguage(lang.code)}
                    aria-label={`Switch to ${lang.name}`}
                >
                    <span className="flag">{lang.flag}</span>
                    <span className="lang-name">{lang.name}</span>
                </button>
            ))}
        </div>
    )
}

export default LanguageSelector
