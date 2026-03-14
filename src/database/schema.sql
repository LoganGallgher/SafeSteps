-- SafeSteps Database Schema
-- Disaster Preparedness Mobile Application
-- Created: 2026-01-31

-- ==========================================
-- 1. Users Table
-- ==========================================
CREATE TABLE IF NOT EXISTS users_table (
  user_id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  total_points INTEGER DEFAULT 0,
  preparedness_level INTEGER DEFAULT 0 CHECK (preparedness_level >= 0 AND preparedness_level <= 100)
);

-- ==========================================
-- 2. Preparedness Tasks Table
-- ==========================================
CREATE TABLE IF NOT EXISTS preparedness_tasks_table (
  task_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  task_name TEXT NOT NULL,
  task_description TEXT,
  category TEXT CHECK (category IN ('flood', 'earthquake', 'hurricane', 'fire', 'general')),
  points_reward INTEGER DEFAULT 10,
  is_completed BOOLEAN DEFAULT 0,
  completed_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON preparedness_tasks_table(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_category ON preparedness_tasks_table(category);
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON preparedness_tasks_table(is_completed);

-- ==========================================
-- 3. Badges Table
-- ==========================================
CREATE TABLE IF NOT EXISTS badges_table (
  badge_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  badge_name TEXT NOT NULL,
  badge_icon_path TEXT,
  unlock_condition TEXT,
  earned_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_badges_user_id ON badges_table(user_id);

-- ==========================================
-- 4. Emergency Kit Items Table
-- ==========================================
CREATE TABLE IF NOT EXISTS emergency_kit_items_table (
  item_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  item_category TEXT CHECK (item_category IN ('food', 'medical', 'tools', 'documents', 'water', 'shelter')),
  is_essential BOOLEAN DEFAULT 1,
  user_has_item BOOLEAN DEFAULT 0,
  icon_path TEXT,
  quantity INTEGER DEFAULT 0,
  expiry_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_kit_user_id ON emergency_kit_items_table(user_id);
CREATE INDEX IF NOT EXISTS idx_kit_category ON emergency_kit_items_table(item_category);
CREATE INDEX IF NOT EXISTS idx_kit_essential ON emergency_kit_items_table(is_essential);

-- ==========================================
-- 5. Local Resources Table
-- ==========================================
CREATE TABLE IF NOT EXISTS local_resources_table (
  resource_id TEXT PRIMARY KEY,
  resource_name TEXT NOT NULL,
  resource_type TEXT CHECK (resource_type IN ('hospital', 'shelter', 'fire_station', 'police', 'pharmacy', 'grocery')),
  location_address TEXT,
  phone_number TEXT,
  latitude REAL,
  longitude REAL,
  website TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_resources_type ON local_resources_table(resource_type);
CREATE INDEX IF NOT EXISTS idx_resources_location ON local_resources_table(latitude, longitude);

-- ==========================================
-- 6. Forum Posts Table
-- ==========================================
CREATE TABLE IF NOT EXISTS forum_posts_table (
  post_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  likes_count INTEGER DEFAULT 0,
  is_deleted BOOLEAN DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users_table(user_id) ON DELETE CASCADE
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON forum_posts_table(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON forum_posts_table(created_at);
CREATE INDEX IF NOT EXISTS idx_posts_deleted ON forum_posts_table(is_deleted);

-- ==========================================
-- 7. Offline Guides Table
-- ==========================================
CREATE TABLE IF NOT EXISTS offline_guides_table (
  guide_id TEXT PRIMARY KEY,
  guide_title TEXT NOT NULL,
  guide_content TEXT NOT NULL,
  disaster_type TEXT CHECK (disaster_type IN ('flood', 'earthquake', 'hurricane', 'fire', 'general')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_pinned BOOLEAN DEFAULT 0
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_guides_disaster_type ON offline_guides_table(disaster_type);
CREATE INDEX IF NOT EXISTS idx_guides_pinned ON offline_guides_table(is_pinned);

-- ==========================================
-- 8. Alerts History Table
-- ==========================================
CREATE TABLE IF NOT EXISTS alerts_history_table (
  alert_id TEXT PRIMARY KEY,
  alert_title TEXT NOT NULL,
  alert_message TEXT NOT NULL,
  alert_type TEXT CHECK (alert_type IN ('warning', 'info', 'critical', 'success')),
  received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_read BOOLEAN DEFAULT 0,
  is_dismissed BOOLEAN DEFAULT 0
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts_history_table(alert_type);
CREATE INDEX IF NOT EXISTS idx_alerts_read ON alerts_history_table(is_read);
CREATE INDEX IF NOT EXISTS idx_alerts_received_at ON alerts_history_table(received_at);