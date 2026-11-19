-- Skedari: schema-java10.sql (brenda aplikacionit, prane package.json)
-- Kerkesat e udhetareve. Te dhena fiktive per laboratorin; ekzekutohet ne Neon SQL Editor.
CREATE TABLE IF NOT EXISTS kerkesat (
  id SERIAL PRIMARY KEY,
  udhetim_id TEXT NOT NULL REFERENCES udhetimet(id),
  udhetar_id TEXT NOT NULL REFERENCES profilet(github_id),
  statusi TEXT NOT NULL DEFAULT 'ne_pritje' CHECK (statusi IN ('ne_pritje', 'e_pranuar')),
  krijuar TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (udhetim_id, udhetar_id)
);

SELECT * FROM kerkesat;