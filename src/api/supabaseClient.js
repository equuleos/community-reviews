import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase configuration. Copy .env.example to .env and set VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

// Maps the legacy entity names used throughout the app to their Postgres tables.
const TABLE_MAP = {
  User: 'profiles',
  Review: 'reviews',
  Post: 'posts',
  Category: 'categories',
  Comment: 'comments',
  Survey: 'surveys',
  SurveyResponse: 'survey_responses',
  Bookmark: 'bookmarks',
  Vote: 'votes',
  Message: 'messages',
  Notification: 'notifications',
  Report: 'reports',
  Follow: 'follows',
  SiteSetting: 'site_settings',
  Community: 'communities',
  CommunityMember: 'community_members',
};

const parseSort = (sort) => {
  if (!sort) return null;
  const desc = sort.startsWith('-');
  return { column: desc ? sort.slice(1) : sort, ascending: !desc };
};

const applyFilters = (query, filters = {}) => {
  let q = query;
  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined) return;
    q = q.eq(key, value);
  });
  return q;
};

const makeEntity = (table) => ({
  list: async (sort, limit) => {
    let q = supabase.from(table).select('*');
    const s = parseSort(sort);
    if (s) q = q.order(s.column, { ascending: s.ascending });
    if (limit) q = q.limit(limit);
    const { data, error } = await q;
    if (error) throw error;
    return data ?? [];
  },
  filter: async (filters = {}, sort, limit) => {
    let q = applyFilters(supabase.from(table).select('*'), filters);
    const s = parseSort(sort);
    if (s) q = q.order(s.column, { ascending: s.ascending });
    if (limit) q = q.limit(limit);
    const { data, error } = await q;
    if (error) throw error;
    return data ?? [];
  },
  get: async (id) => {
    const { data, error } = await supabase.from(table).select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  },
  create: async (payload) => {
    const { data, error } = await supabase.from(table).insert(payload).select().single();
    if (error) throw error;
    return data;
  },
  update: async (id, payload) => {
    const { data, error } = await supabase.from(table).update(payload).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },
  delete: async (id) => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw error;
    return true;
  },
});

const entities = Object.fromEntries(
  Object.entries(TABLE_MAP).map(([name, table]) => [name, makeEntity(table)])
);

const throwIfError = (error) => {
  if (error) throw error;
};

const auth = {
  me: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) throw error || new Error('Not authenticated');
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
    return { id: user.id, email: user.email, ...profile };
  },

  loginViaEmailPassword: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    throwIfError(error);
  },

  register: async ({ email, password, full_name }) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: full_name ? { full_name } : undefined,
      },
    });
    throwIfError(error);
  },

  resendVerificationEmail: async (email) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });
    throwIfError(error);
  },

  resetPasswordRequest: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    throwIfError(error);
  },

  resetPassword: async ({ newPassword }) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    throwIfError(error);
  },

  updateMe: async (payload) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', user.id)
      .select()
      .single();
    throwIfError(error);
    return data;
  },

  logout: async (redirectUrl) => {
    await supabase.auth.signOut();
    if (redirectUrl) window.location.href = redirectUrl;
  },

  redirectToLogin: (redirectUrl) => {
    const target = redirectUrl ? `/login?from=${encodeURIComponent(redirectUrl)}` : '/login';
    window.location.href = target;
  },
};

// Security limits for uploads (client-side guard; the storage bucket should
// also enforce limits server-side via its allowed MIME types / size).
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const integrations = {
  Core: {
    UploadFile: async ({ file }) => {
      if (!file) throw new Error('No file selected.');
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        throw new Error('Unsupported file type. Please upload a JPG, PNG, WEBP, GIF, or AVIF image.');
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        throw new Error('Image is too large. Maximum size is 5 MB.');
      }

      // Sanitise the filename and namespace by user to avoid collisions/abuse.
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('You must be logged in to upload files.');
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;

      const { error } = await supabase.storage.from('uploads').upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      });
      if (error) {
        if (/bucket/i.test(error.message)) {
          throw new Error('Upload storage is not set up yet. Run supabase/storage.sql in your Supabase project.');
        }
        throw error;
      }
      const { data } = supabase.storage.from('uploads').getPublicUrl(path);
      return { file_url: data.publicUrl };
    },
  },
};

// Single object exposing the same shape the app's components rely on
// (entities / auth / integrations) but backed entirely by Supabase.
export const db = { entities, auth, integrations };
