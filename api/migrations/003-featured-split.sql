-- v3: split featured into per-loan-type flags
ALTER TABLE banks ADD COLUMN IF NOT EXISTS is_featured_personal BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE banks ADD COLUMN IF NOT EXISTS is_featured_ipotecar BOOLEAN NOT NULL DEFAULT true;

-- Initialize new columns from legacy is_featured (only on fresh upgrade)
UPDATE banks SET
  is_featured_personal = is_featured,
  is_featured_ipotecar = is_featured
WHERE is_featured_personal IS NULL OR is_featured_ipotecar IS NULL;
