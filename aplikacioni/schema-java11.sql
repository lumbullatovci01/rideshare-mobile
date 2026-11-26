-- Skedari: schema-java11.sql (brenda aplikacionit, prane package.json)
-- Njoftimet per udhetarin. Ekzekutohet ne Neon SQL Editor.
CREATE TABLE IF NOT EXISTS njoftimet (
  id SERIAL PRIMARY KEY,
  kerkesa_id INTEGER NOT NULL REFERENCES kerkesat(id),
  marresi_id TEXT NOT NULL REFERENCES profilet(github_id),
  lloji TEXT NOT NULL DEFAULT 'pranuar' CHECK (lloji IN ('pranuar', 'refuzuar')),
  krijuar TIMESTAMPTZ NOT NULL DEFAULT now(),
  lexuar TIMESTAMPTZ,
  UNIQUE (kerkesa_id, lloji)
);

CREATE INDEX IF NOT EXISTS njoftimet_marresi_idx ON njoftimet (marresi_id, lexuar);

SELECT * FROM njoftimet;