import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const SUPPORTED_LANGUAGES = {
    'Spanish': 'es',
    'French': 'fr',
    'German': 'de',
    'Mandarin Chinese': 'zh-CN',
    'Hindi': 'hi',
    'Standard Arabic': 'ar',
    'Bengali': 'bn',
    'Portuguese': 'pt',
    'Russian': 'ru',
    'Urdu': 'ur',
    'Turkish': 'tr',
    'Hebrew': 'he',
    'Ukrainian': 'uk'
};

const DENSITY_LEVELS = ['Slow', 'Medium', 'Fast', 'Intense'];

// CEFR Word Count Estimations
const CEFR_LEVELS = {
    A1: 250,
    A2: 500,
    B1: 1000,
    B2: 2000,
    C1: 4000,
    C2: 8000,
};

const MainApp = ({ session }) => {
    const [settings, setSettings] = useState({ targetLanguage: 'Spanish', density: 'Medium' });
    const [progress, setProgress] = useState({ learned_word_count: 0, current_cefr_level: 'A1' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Load settings from chrome.storage.sync
        chrome.storage.sync.get('immerse-ai-settings', (data) => {
            if (data['immerse-ai-settings']) {
                setSettings(data['immerse-ai-settings']);
            }
            setLoading(false);
        });

        // Fetch initial progress from the backend
        // This would typically be a more robust solution, maybe fetching from local storage first
        // For now, we just fetch on load
        fetchProgress();

    }, []);

    const fetchProgress = async () => {
        const langCode = SUPPORTED_LANGUAGES[settings.targetLanguage];
        const { data, error } = await supabase
            .from('user_language_progress')
            .select('*')
            .eq('language_code', langCode)
            .single();

        if (data) {
            setProgress(data);
        }
    };


    const handleSettingsChange = (key, value) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        // Save to sync storage and notify background script
        chrome.storage.sync.set({ 'immerse-ai-settings': newSettings });
        chrome.runtime.sendMessage({ type: 'SETTINGS_UPDATE', payload: { [key]: value } });
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
    };

    const wordsForNextLevel = CEFR_LEVELS[progress.current_cefr_level] || 250;
    const progressPercentage = Math.min(100, (progress.learned_word_count / wordsForNextLevel) * 100);

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h4>Welcome, {session.user.email.split('@')[0]}!</h4>

            <div>
                <label htmlFor="language">Target Language: </label>
                <select
                    id="language"
                    value={settings.targetLanguage}
                    onChange={(e) => handleSettingsChange('targetLanguage', e.target.value)}
                >
                    {Object.keys(SUPPORTED_LANGUAGES).map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                    ))}
                </select>
            </div>

            <div>
                <label htmlFor="density">Learning Density: </label>
                <select
                    id="density"
                    value={settings.density}
                    onChange={(e) => handleSettingsChange('density', e.target.value)}
                >
                    {DENSITY_LEVELS.map(level => (
                        <option key={level} value={level}>{level}</option>
                    ))}
                </select>
            </div>

            <div style={{ marginTop: '15px' }}>
                <p><strong>Progress to next level ({progress.current_cefr_level}):</strong></p>
                <p>{progress.learned_word_count} / {wordsForNextLevel} words</p>
                <div style={{ width: '100%', backgroundColor: '#e0e0e0', borderRadius: '5px' }}>
                    <div style={{ width: `${progressPercentage}%`, backgroundColor: '#4caf50', height: '10px', borderRadius: '5px' }}></div>
                </div>
            </div>

            <button onClick={handleLogout} style={{ marginTop: '20px' }}>Logout</button>
        </div>
    );
};

export default MainApp;
