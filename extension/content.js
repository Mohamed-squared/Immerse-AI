let learnedWords = {};

// Function to replace words on the page
function replaceWordsInNode(node) {
    // We only care about text nodes
    if (node.nodeType !== Node.TEXT_NODE) {
        return;
    }

    // Avoid replacing text in script, style, and code tags
    const parentTag = node.parentNode.tagName.toLowerCase();
    if (['script', 'style', 'pre', 'code', 'textarea'].includes(parentTag)) {
        return;
    }

    const text = node.nodeValue;
    const words = text.split(/\b/); // Split by word boundary

    const newNodes = words.map(word => {
        const lowerWord = word.toLowerCase();
        if (learnedWords[lowerWord]) {
            const span = document.createElement('span');
            span.className = 'immerse-ai-word';
            span.textContent = learnedWords[lowerWord].primary_translation.word;

            const tooltip = document.createElement('span');
            tooltip.className = 'immerse-ai-tooltip';
            tooltip.textContent = word; // Show original word
            span.appendChild(tooltip);

            return span;
        } else {
            return document.createTextNode(word);
        }
    });

    if (newNodes.some(n => n.nodeType !== Node.TEXT_NODE)) {
        const fragment = document.createDocumentFragment();
        newNodes.forEach(n => fragment.appendChild(n));
        node.parentNode.replaceChild(fragment, node);
    }
}


function walkTheDOM(rootNode, callback) {
    const walker = document.createTreeWalker(
        rootNode,
        NodeFilter.SHOW_TEXT,
        null,
        false
    );

    let node;
    while (node = walker.nextNode()) {
        callback(node);
    }
}

// Main execution function
function runWordReplacement() {
    walkTheDOM(document.body, replaceWordsInNode);
}

// Load learned words from storage and run the replacement
chrome.storage.local.get('immerse-ai-learned-words', (data) => {
    if (data['immerse-ai-learned-words']) {
        learnedWords = data['immerse-ai-learned-words'];
        runWordReplacement();
    }
});

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'NEW_WORD_LEARNED') {
        // A new word has been learned, update our local copy and re-run
        learnedWords[message.payload.original_word] = message.payload;
        runWordReplacement();
    } else if (message.type === 'FIND_NEW_WORD') {
        // The background script wants a new word to learn
        const newWord = findCandidateWord();
        sendResponse(newWord);
    }
});


function findCandidateWord() {
    const allText = document.body.innerText;
    const words = allText.match(/\b[a-zA-Z]{4,}\b/g) || []; // Words with 4+ letters
    const uniqueWords = [...new Set(words.map(w => w.toLowerCase()))];

    // Filter out words we've already learned
    const newWords = uniqueWords.filter(word => !learnedWords[word]);

    if (newWords.length > 0) {
        // Pick a random word from the list of candidates
        const randomIndex = Math.floor(Math.random() * newWords.length);
        const candidate = newWords[randomIndex];

        // Find the sentence context for the candidate word
        const regex = new RegExp(`[^.!?]*\\b${candidate}\\b[^.!?]*[.!?]`, 'i');
        const contextMatch = allText.match(regex);
        const context = contextMatch ? contextMatch[0].trim() : `A sentence about ${candidate}.`;

        return { word: candidate, context };
    }
    return null; // No new words found
}

console.log('Immerse-AI content script loaded.');
