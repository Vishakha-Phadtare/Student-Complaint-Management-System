-- Add a hardcoded admin user profile to handle queries
INSERT INTO public.profiles (id, name, email, role, department_id, created_at) 
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'Administrator',
  'admin@example.com',
  'admin',
  NULL,
  now()
) ON CONFLICT (id) DO NOTHING;

-- Update RLS policies to allow admin operations without auth
CREATE POLICY "Allow admin operations for hardcoded admin"
  ON public.complaints FOR ALL
  USING (true)
  WITH CHECK (true);

-- Allow public read access to complaints for admin dashboard
CREATE POLICY "Public read access to complaints"
  ON public.complaints FOR SELECT
  USING (true);

-- Allow public update access to complaints for admin
CREATE POLICY "Public update access to complaints"
  ON public.complaints FOR UPDATE
  USING (true);

  -- Sayali@181996