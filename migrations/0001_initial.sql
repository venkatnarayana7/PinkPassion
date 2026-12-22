CREATE TABLE admins (
  username TEXT PRIMARY KEY,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  username TEXT NOT NULL REFERENCES admins(username) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
-- Keys: settings, reviews. The website uses its built-in defaults until each is saved.
CREATE TABLE documents (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE services (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  image TEXT NOT NULL DEFAULT '',
  price TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE gallery (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  image TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);
INSERT INTO services (id, title, description, category, image, price, active, sort_order) VALUES
  ('11adfb86-73a2-4721-95cc-1ce8988e64e9', 'Acne Treatments', '', 'Skin & Facial Care', '', '', 1, 0),
  ('348ad4a8-bd67-4fb8-b8a6-000c7ee2e7b8', 'Facials', '', 'Skin & Facial Care', '', '', 1, 1),
  ('79edde98-2675-4c51-a07d-3cfa3a68159e', 'Skin Care', '', 'Skin & Facial Care', '', '', 1, 2),
  ('e8e5bed5-9dcd-4018-bfc5-d4c40d670b85', 'Blow Dry', '', 'Hair Care & Styling', '', '', 1, 3),
  ('c03ec137-2d82-417b-bfd3-a139b34c5b6a', 'Haircut', '', 'Hair Care & Styling', '', '', 1, 4),
  ('0cbae65e-8676-4873-a0ea-3a2a13568f45', 'Hairstyling', '', 'Hair Care & Styling', '', '', 1, 5),
  ('57b9b64c-fee3-4faf-a489-33bd09d0a5b1', 'Shampoo & Conditioning', '', 'Hair Care & Styling', '', '', 1, 6),
  ('ee53c429-9f75-4d69-bb0c-8b7a2bf842e1', 'Body Waxing', '', 'Waxing & Grooming', '', '', 1, 7),
  ('52b6975c-2124-4bf3-b826-d224b3f28934', 'Manicure', '', 'Waxing & Grooming', '', '', 1, 8),
  ('959cbf5c-b275-4ce9-b1ba-4dc48e24d8ac', 'Pedicure', '', 'Waxing & Grooming', '', '', 1, 9),
  ('bb164de7-124f-4b16-8ce2-54a8b8139a6f', 'Eyebrow Beautification', '', 'Eyebrow Beautification', '', '', 1, 10),
  ('1ffc0bfd-ec46-42ce-a511-ae1bf0b0ecaf', 'Eyebrow Shaping', '', 'Eyebrow Beautification', '', '', 1, 11),
  ('00c12ebb-b532-4858-a648-29824386595e', 'Eyebrow Threading', '', 'Eyebrow Beautification', '', '', 1, 12),
  ('3b90f365-f4e5-486e-92b4-0c96ec6518af', 'Bridal Services', '', 'Bridal Services', '', '', 1, 13),
  ('2eb7b03a-6640-4e1d-b6c4-9d398a0cd3fc', 'Make-up', '', 'Bridal Services', '', '', 1, 14),
  ('e3ef34dd-3b1b-4d1f-9775-d653e23d5088', 'Make-up Services', '', 'Bridal Services', '', '', 1, 15),
  ('bf7340b9-ba33-44c6-961e-ff675fa6c8e2', 'Wedding and Event Preparation', '', 'Bridal Services', '', '', 1, 16),
  ('e549a911-711a-42c5-9bff-8cf5a8d5f82b', 'Spa Services', '', 'Special Treatments', '', '', 1, 17),
  ('09e7d8c5-6a1a-4939-a1f6-bafa42b0cb12', 'Tanning', '', 'Special Treatments', '', '', 1, 18);
