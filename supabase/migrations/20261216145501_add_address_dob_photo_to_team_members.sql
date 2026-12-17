/*
# Add address, date of birth, and photo to team members

1. Modified Tables
- `team_members`
  - `address` (text, nullable) - member's address
  - `date_of_birth` (date, nullable) - member's date of birth
  - `photo_url` (text, nullable) - public URL of the member's photo in Supabase Storage

2. Storage
- Create a public storage bucket `member-photos` for member profile pictures.
- Policies on `storage.objects`: public read, and insert/update/delete for anon +
  authenticated within that bucket (single-tenant admin app).

3. Notes
- Columns are nullable so existing member records remain valid without backfill.
- Grants: new columns inherit table-level grants already given to anon + authenticated.
*/

ALTER TABLE team_members ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS date_of_birth date;
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS photo_url text;

INSERT INTO storage.buckets (id, name, public)
VALUES ('member-photos', 'member-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read member photos" ON storage.objects;
CREATE POLICY "Public read member photos"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'member-photos');

DROP POLICY IF EXISTS "Insert member photos" ON storage.objects;
CREATE POLICY "Insert member photos"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'member-photos');

DROP POLICY IF EXISTS "Update member photos" ON storage.objects;
CREATE POLICY "Update member photos"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (bucket_id = 'member-photos')
WITH CHECK (bucket_id = 'member-photos');

DROP POLICY IF EXISTS "Delete member photos" ON storage.objects;
CREATE POLICY "Delete member photos"
ON storage.objects FOR DELETE
TO anon, authenticated
USING (bucket_id = 'member-photos');
