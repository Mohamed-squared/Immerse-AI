-- Immerse-AI Supabase Schema
-- This script contains all the table definitions and Row Level Security (RLS) policies.

-- 1. Create the 'profiles' table
-- This table stores public user data and links to the 'auth.users' table.
CREATE TABLE public.profiles (
  id uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  active_language_code text,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- RLS Policy for 'profiles'
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile."
ON public.profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile."
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile."
ON public.profiles FOR UPDATE
USING (auth.uid() = id);


-- 2. Create the 'user_language_progress' table
-- This table tracks a user's progress for each target language.
CREATE TABLE public.user_language_progress (
  id uuid DEFAULT extensions.uuid_generate_v4() NOT NULL,
  user_id uuid NOT NULL,
  language_code text NOT NULL,
  learned_word_count integer DEFAULT 0 NOT NULL,
  current_cefr_level text DEFAULT 'A1'::text NOT NULL,
  CONSTRAINT user_language_progress_pkey PRIMARY KEY (id),
  CONSTRAINT user_language_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE,
  CONSTRAINT user_language_progress_user_id_language_code_key UNIQUE (user_id, language_code)
);

-- RLS Policy for 'user_language_progress'
ALTER TABLE public.user_language_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own language progress."
ON public.user_language_progress FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own language progress."
ON public.user_language_progress FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own language progress."
ON public.user_language_progress FOR UPDATE
USING (auth.uid() = user_id);


-- 3. Create the 'learned_words' table
-- This table stores every word a user has learned, including AI-generated data.
CREATE TABLE public.learned_words (
  id uuid DEFAULT extensions.uuid_generate_v4() NOT NULL,
  user_id uuid NOT NULL,
  language_code text NOT NULL,
  original_word text NOT NULL,
  source_context_sentence text,
  ai_response_data jsonb,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT learned_words_pkey PRIMARY KEY (id),
  CONSTRAINT learned_words_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

-- Add an index for faster lookups
CREATE INDEX learned_words_user_id_language_code_original_word_idx
ON public.learned_words(user_id, language_code, original_word);

-- RLS Policy for 'learned_words'
ALTER TABLE public.learned_words ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own learned words."
ON public.learned_words FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own learned words."
ON public.learned_words FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own learned words."
ON public.learned_words FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own learned words."
ON public.learned_words FOR DELETE
USING (auth.uid() = user_id);


-- 4. Function to create a new profile on user signup
-- This function is triggered when a new user signs up via Supabase Auth.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (new.id);
  RETURN new;
END;
$$;

-- 5. Trigger to call the function
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 6. Function to increment word count
-- This is an RPC function that can be called from the backend server.
CREATE OR REPLACE FUNCTION increment_word_count(p_user_id uuid, p_lang_code text)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  -- First, ensure a progress record exists for this user and language
  INSERT INTO public.user_language_progress (user_id, language_code)
  VALUES (p_user_id, p_lang_code)
  ON CONFLICT (user_id, language_code) DO NOTHING;

  -- Now, update the count
  UPDATE public.user_language_progress
  SET learned_word_count = learned_word_count + 1
  WHERE user_id = p_user_id AND language_code = p_lang_code;
END;
$$;
