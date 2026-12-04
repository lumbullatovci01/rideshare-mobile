ALTER TABLE udhetimet DROP CONSTRAINT IF EXISTS udhetimet_vende_jo_negative;
ALTER TABLE udhetimet ADD CONSTRAINT udhetimet_vende_jo_negative CHECK (vende >= 0);

SELECT id, vende, shofer_id FROM udhetimet;