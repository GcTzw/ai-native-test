-- Keep the original rows and the inquiries table. Only complete records appear on the program.
ALTER TABLE events ADD COLUMN genre TEXT;
ALTER TABLE events ADD COLUMN image TEXT;
ALTER TABLE events ADD COLUMN day TEXT;
ALTER TABLE events ADD COLUMN time TEXT;
ALTER TABLE events ADD COLUMN minutes INTEGER CHECK(minutes > 0);
ALTER TABLE events ADD COLUMN intro TEXT;
ALTER TABLE events ADD COLUMN story TEXT;
ALTER TABLE events ADD COLUMN question TEXT;
ALTER TABLE events ADD COLUMN answer TEXT;
ALTER TABLE events ADD COLUMN ticket_url TEXT;
ALTER TABLE events ADD COLUMN is_demo INTEGER NOT NULL DEFAULT 1 CHECK(is_demo IN (0, 1));

CREATE INDEX events_public_schedule ON events (published, day, time, slug);

INSERT INTO events (slug, title, genre, image, day, time, minutes, intro, story, question, answer, published) VALUES
  ('piano-trio', '夜色爵士三重奏', '爵士樂', 'jazz', '2027-03-12', '19:30', 90, '鋼琴、低音提琴與爵士鼓，在一首首經典曲目中交換主角。', '從一段慢板藍調開始，鋼琴先奏出主題，低音提琴再接過旋律。聽到鼓手用鼓刷輕敲小鼓時，試著留意下一個樂句是誰先開口。下半場，三位樂手將以即興輪奏回應彼此。', '第一次聽爵士樂，怎麼跟上即興演奏？', '先記住開頭的旋律。當樂手輪流獨奏結束，三件樂器再度奏出熟悉的主題，就能聽出一首曲子的起承轉合。', 1),
  ('spring-strings', '春日弦樂四重奏', '室內樂', 'strings', '2027-03-20', '14:30', 75, '兩把小提琴、中提琴與大提琴，用四條旋律描繪初春的午後。', '上半場從海頓的弦樂四重奏選段出發，聽四個聲部如何接續同一句旋律。下半場轉入德布西的音色世界，樂手將示範撥弦與運弓如何改變同一個音的表情。', '演出會介紹曲目嗎？', '會。樂手會在每個選段之前簡短導聆，並用樂器示範即將出現的主題。', 1),
  ('voices', '人聲之間', '聲樂', 'choir', '2027-03-28', '15:00', 60, '六位歌者以無伴奏和聲，重新編織記憶裡的台灣民謠。', '一個聲部輕聲哼唱，第二個聲部加入長音，低音再托起整首歌的節奏。六位歌者從單旋律唱到完整的六聲部，讓聽眾聽見和聲一層層形成的過程。', '無伴奏演唱的節奏從哪裡來？', '歌者用呼吸、子音與低聲部的反覆音型維持節拍，整場演出由人聲完成。', 1)
ON CONFLICT(slug) DO NOTHING;
