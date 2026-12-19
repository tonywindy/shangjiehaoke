ALTER TABLE sessions ADD COLUMN device_name TEXT NOT NULL DEFAULT '已有登录设备';
ALTER TABLE sessions ADD COLUMN trusted INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sessions ADD COLUMN activity_at TEXT;
UPDATE sessions SET activity_at = last_seen_at;
