-- Songmail's simple message-and-song database.
-- Run this in the Cloudflare D1 console.
CREATE TABLE IF NOT EXISTS letters (
  id TEXT PRIMARY KEY,
  sender TEXT NOT NULL DEFAULT 'Someone special',
  recipient TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  song_url TEXT NOT NULL,
  opening_style TEXT NOT NULL DEFAULT 'wax',
  visibility TEXT NOT NULL DEFAULT 'public',
  anonymous INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_letters_recipient_created
ON letters(recipient, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_letters_public_created
ON letters(visibility, created_at DESC);
