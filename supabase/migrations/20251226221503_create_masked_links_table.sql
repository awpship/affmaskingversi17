/*
  # Create Masked Links Table

  1. New Tables
    - `masked_links`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `title` (text, link title)
      - `description` (text, meta description)
      - `target_url` (text, main affiliate URL)
      - `bonus_link` (text, optional bonus URL)
      - `og_image` (text, OG image URL)
      - `short_code` (text, unique short code)
      - `clicks` (integer, click counter)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `masked_links` table
    - Add policy for users to read their own links
    - Add policy for users to create their own links
    - Add policy for users to update their own links
    - Add policy for users to delete their own links
*/

-- Create masked_links table
CREATE TABLE IF NOT EXISTS masked_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  target_url text NOT NULL,
  bonus_link text DEFAULT '',
  og_image text DEFAULT '',
  short_code text UNIQUE NOT NULL,
  clicks integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index on short_code for fast lookup
CREATE INDEX IF NOT EXISTS idx_masked_links_short_code ON masked_links(short_code);

-- Create index on user_id for fast user queries
CREATE INDEX IF NOT EXISTS idx_masked_links_user_id ON masked_links(user_id);

-- Enable RLS
ALTER TABLE masked_links ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own links
CREATE POLICY "Users can read own links"
  ON masked_links
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can create their own links
CREATE POLICY "Users can create own links"
  ON masked_links
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own links
CREATE POLICY "Users can update own links"
  ON masked_links
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own links
CREATE POLICY "Users can delete own links"
  ON masked_links
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_masked_links_updated_at
  BEFORE UPDATE ON masked_links
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
