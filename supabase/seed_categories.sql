-- =====================================================================
-- Seed default forum categories (matches forum.js MAIN_CATEGORIES)
-- Safe to run multiple times — uses ON CONFLICT DO NOTHING.
-- Run AFTER schema.sql in the Supabase SQL editor.
-- =====================================================================

insert into public.categories (name, slug, description, color, sort_order, is_active) values
  ('Muscle Building',    'muscle-building',  'Training, nutrition, and discussion for building lean muscle.',        '#6366f1', 1,  true),
  ('Peptides',           'peptides',         'Educational discussion about peptides, research, and recovery.',        '#8b5cf6', 2,  true),
  ('Weight Loss',        'weight-loss',      'Community experiences and education around weight-loss treatments.',    '#ec4899', 3,  true),
  ('Injectables',        'injectables',      'Discussion and education about injectable compounds.',                  '#f59e0b', 4,  true),
  ('Orals',              'orals',            'Discussion and education about oral compounds.',                        '#10b981', 5,  true),
  ('Men''s Health',      'mens-health',      'Hormone health, bloodwork, and wellness for men.',                     '#3b82f6', 6,  true),
  ('Cycles & Stacking',  'cycles-stacking',  'Harm-reduction focused education on cycles and stacking.',             '#f97316', 7,  true),
  ('Workouts',           'workouts',         'Share and review training splits and workout programs.',               '#14b8a6', 8,  true),
  ('Safety & Education', 'safety-education', 'Stay safe: bloodwork, check-ins, and side-effect awareness.',         '#22c55e', 9,  true)
on conflict (slug) do nothing;
