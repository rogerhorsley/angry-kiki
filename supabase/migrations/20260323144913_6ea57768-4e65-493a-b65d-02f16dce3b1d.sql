-- Create timestamp update function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Mood records table
CREATE TABLE public.mood_records (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('mad', 'calm')),
  note TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)
);

ALTER TABLE public.mood_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own records" ON public.mood_records FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own records" ON public.mood_records FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own records" ON public.mood_records FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own records" ON public.mood_records FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_mood_records_updated_at
  BEFORE UPDATE ON public.mood_records
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Fire quotes table
CREATE TABLE public.fire_quotes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quote TEXT NOT NULL,
  context TEXT DEFAULT '',
  mood_record_id UUID REFERENCES public.mood_records(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.fire_quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own quotes" ON public.fire_quotes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own quotes" ON public.fire_quotes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own quotes" ON public.fire_quotes FOR DELETE USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_mood_records_user_date ON public.mood_records (user_id, date);
CREATE INDEX idx_fire_quotes_user ON public.fire_quotes (user_id, created_at DESC);