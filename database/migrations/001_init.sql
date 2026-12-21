-- Initial database migration for Gyanartha Quiz Fest 2027
-- Creates essential tables: users, quizzes, registrations

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'participant' CHECK (role IN ('participant', 'organizer', 'admin')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  max_members INTEGER DEFAULT 4,
  fee VARCHAR(50) DEFAULT '₹500',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create registrations table
CREATE TABLE IF NOT EXISTS registrations (
  id SERIAL PRIMARY KEY,
  team_name VARCHAR(255) NOT NULL,
  members JSONB DEFAULT '[]',
  quiz_id INTEGER REFERENCES quizzes(id),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'checked_in')),
  upi_transaction_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  verified_at TIMESTAMP,
  checked_in_at TIMESTAMP
);

-- Insert default quizzes
INSERT INTO quizzes (title, description, max_members, fee) VALUES
  ('General Knowledge', 'Test your knowledge across various topics', 4, '₹500'),
  ('Science Quiz', 'Questions from physics, chemistry, and biology', 4, '₹500'),
  ('Current Affairs', 'Stay updated with recent events and news', 4, '₹500'),
  ('Coding Challenge', 'Programming problems and algorithms', 2, '₹750')
ON CONFLICT (id) DO NOTHING;

-- Create admin/organizer user
INSERT INTO users (email, password, role) VALUES
  ('admin@gyanartha.in', '$2a$12$LQv3eHaFEsYulVw0wKs9KOe8xRz6eCeSt3qJhJmYzKqIHX.OU.zKy', 'admin')
ON CONFLICT (email) DO NOTHING;
