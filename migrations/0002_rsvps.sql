-- Attendance answers. One row per guest (name_key); a later answer replaces the earlier one.
CREATE TABLE rsvps (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  name_key   TEXT    NOT NULL UNIQUE,
  choice     TEXT    NOT NULL CHECK (choice IN ('both', 'act', 'party', 'none')),
  guests     INTEGER NOT NULL CHECK (guests BETWEEN 0 AND 10),
  created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
