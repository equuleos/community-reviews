import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';
import {
  MAIN_CATEGORIES, TAGS, BEST_FOR, GOALS,
  POPULAR_COMMUNITIES, TOP_REVIEWS, POPULAR_POSTS, NEW_CONTENT, SAFETY_DISCLAIMER,
} from '@/config/forum';

export const FORUM_CONFIG_KEY = 'forum_config';

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Helpers to turn editable text <-> structured lists
export const linesToList = (text) =>
  (text || '').split('\n').map((l) => l.trim()).filter(Boolean);

export const linesToLabelSlug = (text) =>
  linesToList(text).map((label) => ({ label, slug: slugify(label) }));

export const linesToPairs = (text) =>
  linesToList(text).map((line) => {
    const [a, b] = line.split('|').map((s) => s.trim());
    return [a, b];
  });

// Defaults expressed as editable text so the admin form can show/edit them
export const DEFAULT_FORUM_TEXT = {
  categories: MAIN_CATEGORIES.map((c) => c.label).join('\n'),
  goals: GOALS.join('\n'),
  tags: TAGS.join('\n'),
  best_for: BEST_FOR.map((b) => b.label).join('\n'),
  safety_disclaimer: SAFETY_DISCLAIMER,
  popular_communities: POPULAR_COMMUNITIES.map((c) => `${c.name} | ${c.members}`).join('\n'),
  top_reviews: TOP_REVIEWS.join('\n'),
  popular_posts: POPULAR_POSTS.map((p) => `${p.title} | ${p.comments}`).join('\n'),
  new_content: NEW_CONTENT.join('\n'),
};

export function useForumConfig() {
  const { data } = useQuery({
    queryKey: ['forum-config'],
    queryFn: async () => {
      const rows = await db.entities.SiteSetting.filter({ key: FORUM_CONFIG_KEY }, '', 1);
      return rows[0]?.value || null;
    },
    staleTime: 5 * 60 * 1000,
  });

  const text = { ...DEFAULT_FORUM_TEXT, ...(data || {}) };

  return {
    raw: text,
    categories: linesToLabelSlug(text.categories),
    goals: linesToList(text.goals),
    tags: linesToList(text.tags),
    bestFor: linesToLabelSlug(text.best_for),
    safetyDisclaimer: text.safety_disclaimer,
    popularCommunities: linesToPairs(text.popular_communities).map(([name, members]) => ({ name, members })),
    topReviews: linesToList(text.top_reviews),
    popularPosts: linesToPairs(text.popular_posts).map(([title, comments]) => ({ title, comments: Number(comments) || 0 })),
    newContent: linesToList(text.new_content),
  };
}
