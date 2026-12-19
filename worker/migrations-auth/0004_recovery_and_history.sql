ALTER TABLE users ADD COLUMN recovery_hash TEXT;
ALTER TABLE users ADD COLUMN local_unlock_key TEXT;

CREATE TABLE workspace_sync_history (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  cipher_version INTEGER NOT NULL,
  algorithm TEXT NOT NULL,
  payload_key TEXT NOT NULL,
  payload_size INTEGER NOT NULL,
  payload_sha256 TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT,
  purpose TEXT NOT NULL DEFAULT 'auto',
  PRIMARY KEY (user_id, revision)
);

INSERT INTO workspace_sync_history
  SELECT user_id, revision, cipher_version, algorithm, payload_key, payload_size,
         payload_sha256, updated_at, updated_by, 'auto' FROM workspace_sync_snapshots;

ALTER TABLE workspace_sync_snapshots ADD COLUMN purpose TEXT NOT NULL DEFAULT 'auto';

CREATE TRIGGER workspace_history_insert AFTER INSERT ON workspace_sync_snapshots
BEGIN
  INSERT INTO workspace_sync_history VALUES (
    NEW.user_id, NEW.revision, NEW.cipher_version, NEW.algorithm, NEW.payload_key,
    NEW.payload_size, NEW.payload_sha256, NEW.updated_at, NEW.updated_by, NEW.purpose
  );
END;

CREATE TRIGGER workspace_history_update AFTER UPDATE OF revision ON workspace_sync_snapshots
BEGIN
  INSERT INTO workspace_sync_history VALUES (
    NEW.user_id, NEW.revision, NEW.cipher_version, NEW.algorithm, NEW.payload_key,
    NEW.payload_size, NEW.payload_sha256, NEW.updated_at, NEW.updated_by, NEW.purpose
  );
END;
