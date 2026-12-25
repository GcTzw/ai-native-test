CREATE TABLE events (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  published INTEGER NOT NULL CHECK(published IN (0, 1))
);
INSERT INTO events VALUES ('jazz', '爵士三重奏', 1), ('draft', '未發布節目', 0);

CREATE TABLE inquiries (
  id TEXT PRIMARY KEY,
  request_key TEXT NOT NULL UNIQUE,
  message TEXT NOT NULL
);
