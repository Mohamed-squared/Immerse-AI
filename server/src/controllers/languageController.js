import { getAiWordDetails } from '../services/gemini.js';
import { getSupabaseClient } from '../services/supabase.js';

export async function getWordDetails(req, res, next) {
  const { word, context, targetLanguage } = req.body;
  const userId = req.user.id;

  if (!word || !context || !targetLanguage) {
    return res.status(400).json({ error: 'Missing required fields: word, context, targetLanguage' });
  }

  try {
    // 1. Get the comprehensive details from the AI
    const aiResponse = await getAiWordDetails(word, context, targetLanguage);

    // 2. Save the result to the database
    const supabase = getSupabaseClient();
    const { data: learnedWord, error: dbError } = await supabase
      .from('learned_words')
      .insert({
        user_id: userId,
        language_code: aiResponse.target_language,
        original_word: word.toLowerCase(),
        source_context_sentence: context,
        ai_response_data: aiResponse,
      })
      .select()
      .single();

    if (dbError) {
      console.error('Supabase error saving word:', dbError);
      throw new Error('Failed to save word to database.');
    }

    // 3. Update the user's progress count
    const { error: progressError } = await supabase.rpc('increment_word_count', {
        p_user_id: userId,
        p_lang_code: aiResponse.target_language
    });

    if (progressError) {
        console.error('Supabase error updating progress:', progressError);
        // This is not a fatal error for the user, so we'll just log it
    }


    // 4. Return the AI response to the client
    res.status(200).json(aiResponse);

  } catch (error) {
    console.error('Error in getWordDetails controller:', error);
    res.status(500).json({ error: 'An error occurred while processing the word.' });
    next(error);
  }
}

export async function getUserProgress(req, res, next) {
    const { language_code } = req.query;
    const userId = req.user.id;

    if (!language_code) {
        return res.status(400).json({ error: 'Missing required query parameter: language_code' });
    }

    try {
        const supabase = getSupabaseClient();

        // Fetch language progress
        const { data: progress, error: progressError } = await supabase
            .from('user_language_progress')
            .select('*')
            .eq('user_id', userId)
            .eq('language_code', language_code)
            .single();

        if (progressError) throw progressError;

        // Fetch all learned words for that language
        const { data: words, error: wordsError } = await supabase
            .from('learned_words')
            .select('*')
            .eq('user_id', userId)
            .eq('language_code', language_code);

        if (wordsError) throw wordsError;

        res.status(200).json({
            progress,
            words
        });

    } catch (error) {
        console.error('Error fetching user progress:', error);
        res.status(500).json({ error: 'Failed to fetch user progress.' });
        next(error);
    }
}
