// --- Constants ---
const API_BASE_URL = 'http://localhost:3001/api';
const ALARM_NAME = 'IMMERSE_AI_NEW_WORD_ALARM';

// --- State Management ---
let userSession = null;
let userSettings = {
    targetLanguage: 'Spanish', // Default
    density: 'Medium' // Default
};

// --- Storage Initialization ---
chrome.runtime.onInstalled.addListener(() => {
    // Load session and settings from storage on startup
    chrome.storage.local.get(['immerse-ai-session', 'immerse-ai-settings'], (data) => {
        if (data['immerse-ai-session']) {
            userSession = data['immerse-ai-session'];
        }
        if (data['immerse-ai-settings']) {
            userSettings = data['immerse-ai-settings'];
        }
        // Start the alarm if the user is logged in
        if (userSession) {
            setupAlarm();
        }
    });
     // Initialize learned words storage
    chrome.storage.local.get('immerse-ai-learned-words', (data) => {
        if (!data['immerse-ai-learned-words']) {
            chrome.storage.local.set({ 'immerse-ai-learned-words': {} });
        }
    });
});


// --- Alarm Management ---
function getAlarmFrequency() {
    switch (userSettings.density) {
        case 'Slow': return 15; // minutes
        case 'Medium': return 10;
        case 'Fast': return 5;
        case 'Intense': return 2;
        default: return 10;
    }
}

function setupAlarm() {
    const periodInMinutes = getAlarmFrequency();
    chrome.alarms.create(ALARM_NAME, {
        delayInMinutes: 1, // Start after 1 minute
        periodInMinutes: periodInMinutes
    });
    console.log(`Alarm set to trigger every ${periodInMinutes} minutes.`);
}

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) {
        console.log('Alarm triggered. Attempting to learn a new word.');
        learnNewWordProcess();
    }
});


// --- Core Learning Process ---
async function learnNewWordProcess() {
    if (!userSession) {
        console.log('Cannot learn new word, user not logged in.');
        return;
    }

    // 1. Ask the active content script for a candidate word
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;

    const candidate = await chrome.tabs.sendMessage(tab.id, { type: 'FIND_NEW_WORD' });

    if (!candidate) {
        console.log('No new candidate word found on the current page.');
        return;
    }

    try {
        // 2. Call the backend API to get word details
        const response = await fetch(`${API_BASE_URL}/word-details`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userSession.access_token}`
            },
            body: JSON.stringify({
                word: candidate.word,
                context: candidate.context,
                targetLanguage: userSettings.targetLanguage
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed with status: ${response.status}`);
        }

        const wordDetails = await response.json();

        // 3. Store the newly learned word in local storage
        const { 'immerse-ai-learned-words': learnedWords } = await chrome.storage.local.get('immerse-ai-learned-words');
        learnedWords[wordDetails.original_word.toLowerCase()] = wordDetails;
        await chrome.storage.local.set({ 'immerse-ai-learned-words': learnedWords });

        // 4. Notify all content scripts about the new word
        const allTabs = await chrome.tabs.query({});
        for (const t of allTabs) {
            try {
                // We don't care about the response, just send the update
                chrome.tabs.sendMessage(t.id, { type: 'NEW_WORD_LEARNED', payload: wordDetails });
            } catch (e) {
                // This will fail for tabs that don't have the content script injected, which is fine.
            }
        }
        console.log(`Successfully learned and broadcasted the new word: ${wordDetails.original_word}`);

    } catch (error) {
        console.error('Error in learnNewWordProcess:', error);
    }
}


// --- Message Handling ---
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'SESSION_UPDATE') {
        const session = message.payload;
        if (session) {
            userSession = { access_token: session.access_token, user_id: session.user.id };
            chrome.storage.local.set({ 'immerse-ai-session': userSession });
            console.log('Background: Session token stored.');
            setupAlarm();
        } else {
            userSession = null;
            chrome.storage.local.remove('immerse-ai-session');
            chrome.alarms.clear(ALARM_NAME);
            console.log('Background: Session cleared and alarm stopped.');
        }
    } else if (message.type === 'SETTINGS_UPDATE') {
        userSettings = { ...userSettings, ...message.payload };
        chrome.storage.sync.set({ 'immerse-ai-settings': userSettings });
        console.log('Background: Settings updated.', userSettings);
        // If the user is logged in, reset the alarm with the new frequency
        if (userSession) {
            setupAlarm();
        }
    }
    return true; // Keep the message channel open for async responses
});
