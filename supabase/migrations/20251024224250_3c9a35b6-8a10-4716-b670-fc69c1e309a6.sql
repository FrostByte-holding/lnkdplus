-- Create urls table for storing shortened URLs
CREATE TABLE public.urls (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  short_code TEXT NOT NULL UNIQUE,
  original_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.urls ENABLE ROW LEVEL SECURITY;

-- Allow public read access (anyone can access shortened URLs)
CREATE POLICY "Anyone can view URLs" 
ON public.urls 
FOR SELECT 
USING (true);

-- Allow public insert (anyone can create shortened URLs)
CREATE POLICY "Anyone can create URLs" 
ON public.urls 
FOR INSERT 
WITH CHECK (true);