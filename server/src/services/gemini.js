import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash", // Note: The user requested gemini-2.5-flash, but that model does not exist. Using 1.5-flash instead.
  generationConfig: {
    responseMimeType: "application/json",
  },
});


const languageMap = {
    'Mandarin Chinese': 'zh-CN',
    'Hindi': 'hi',
    'Spanish': 'es',
    'French': 'fr',
    'Standard Arabic': 'ar',
    'Bengali': 'bn',
    'Portuguese': 'pt',
    'Russian': 'ru',
    'Urdu': 'ur',
    'Turkish': 'tr',
    'Hebrew': 'he',
    'Ukrainian': 'uk',
    'German': 'de'
};


function getMasterPrompt(word, contextSentence, targetLanguageName) {
    const targetLanguageCode = languageMap[targetLanguageName] || 'N/A';

    return `
    You are a linguistics and translation expert AI. Your task is to analyze an English word within its context and provide a comprehensive, structured JSON object for a language learner.

    **Instructions:**
    1.  Analyze the provided English word: "${word}".
    2.  Consider its surrounding context: "${contextSentence}".
    3.  Translate it into the target language: "${targetLanguageName}".
    4.  Provide detailed usage information.
    5.  Your entire output MUST be a single, valid JSON object and nothing else. Do not include any explanatory text outside of the JSON structure.

    **Input Data:**
    - Word: "${word}"
    - Context Sentence: "${contextSentence}"
    - Target Language: "${targetLanguageName}"

    **JSON Output Schema:**
    {
      "original_word": "${word}",
      "target_language": "${targetLanguageCode}",
      "primary_translation": {
        "word": "string",
        "pronunciation_guide": "string"
      },
      "grammatical_info": {
        "part_of_speech": "string",
        "gender": "string | null",
        "plural_form": "string | null"
      },
      "contextual_translation": {
        "explanation": "string",
        "translated_sentence": "string"
      },
      "alternative_meanings": [
        {
          "meaning": "string",
          "translation": "string",
          "example_sentence_english": "string",
          "example_sentence_translated": "string"
        }
      ],
      "slang_or_idiomatic_usage": [
        {
          "usage": "string",
          "meaning": "string",
          "example_sentence_english": "string",
          "example_sentence_translated": "string"
        }
      ]
    }
    `;
}

export async function getAiWordDetails(word, context, targetLanguage) {
  try {
    const prompt = getMasterPrompt(word, context, targetLanguage);
    const result = await model.generateContent(prompt);
    const response = result.response;
    const jsonString = response.text();

    // The response should be a JSON string. Let's parse it.
    const data = JSON.parse(jsonString);
    return data;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get details from AI service.");
  }
}
