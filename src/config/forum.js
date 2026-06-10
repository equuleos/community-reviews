// Default forum configuration for the left/right sidebars and filters.
// These act as sensible defaults; Stage 3 will let the Super Admin edit
// them from the backend (stored in site_settings) without touching code.

export const PRIMARY_NAV = [
  { label: 'Home', path: '/', icon: 'Home' },
  { label: 'Popular', path: '/?sort=popular', icon: 'Flame' },
  { label: 'New Posts', path: '/?sort=new', icon: 'Clock' },
  { label: 'Trending', path: '/?sort=trending', icon: 'TrendingUp' },
  { label: 'Communities', path: '/communities', icon: 'Users' },
  { label: 'Saved Posts', path: '/bookmarks', icon: 'Bookmark' },
  { label: 'Ask a Question', path: '/create-post', icon: 'HelpCircle' },
];

export const MAIN_CATEGORIES = [
  { label: 'Muscle Building', slug: 'muscle-building' },
  { label: 'Peptides', slug: 'peptides' },
  { label: 'Weight Loss', slug: 'weight-loss' },
  { label: 'Injectables', slug: 'injectables' },
  { label: 'Orals', slug: 'orals' },
  { label: "Men's Health", slug: 'mens-health' },
  { label: 'Cycles & Stacking', slug: 'cycles-stacking' },
  { label: 'Workouts', slug: 'workouts' },
  { label: 'Safety & Education', slug: 'safety-education' },
];

export const TAGS = [
  'Beginner Friendly', 'Advanced', 'Injectable', 'Oral', 'Fat Loss',
  'Recovery', 'Strength', 'Hormone Health', 'Side Effects', 'Bloodwork',
  'Reviews', 'Questions', 'Before & After', 'Research',
];

export const BEST_FOR = [
  { label: 'Best for Muscle Gain', slug: 'muscle-gain' },
  { label: 'Best for Weight Loss', slug: 'weight-loss' },
  { label: 'Best for Recovery', slug: 'recovery' },
  { label: "Best for Men's Health", slug: 'mens-health' },
  { label: 'Best for Beginners', slug: 'beginners' },
  { label: 'Best for Advanced Users', slug: 'advanced' },
];

export const GOALS = [
  'Build Muscle', 'Lose Weight', 'Improve Recovery',
  "Improve Men's Health", 'Enhance Workout Performance',
];

export const POPULAR_COMMUNITIES = [
  { name: 'Muscle Building Hub', members: '128K' },
  { name: 'Peptide Talk', members: '94K' },
  { name: 'Weight Loss Injectables', members: '87K' },
  { name: "Men's Health Forum", members: '76K' },
  { name: 'Workout Protocols', members: '64K' },
  { name: 'Cycle Education', members: '51K' },
];

export const TOP_REVIEWS = [
  '12-week weight loss progress review',
  'My experience improving recovery and sleep',
  'Workout program review for cutting phase',
  'Beginner-friendly supplement discussion',
];

export const POPULAR_POSTS = [
  { title: 'What should beginners know before starting?', comments: 312 },
  { title: 'Best workout plan for fat loss?', comments: 248 },
  { title: 'Oral vs injectable: pros and cons discussion', comments: 196 },
  { title: 'How often should bloodwork be checked?', comments: 154 },
];

export const NEW_CONTENT = [
  'New beginner guide added',
  'Community Q&A thread opened',
  'Latest workout discussion',
  'New safety checklist',
];

export const SAFETY_DISCLAIMER =
  'Always speak with a qualified medical professional before starting any medication, hormone-related product, injectable, oral compound, peptide, or weight-loss treatment. This community is for education and harm reduction only.';
