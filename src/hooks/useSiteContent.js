import { useQuery } from '@tanstack/react-query';
import { db } from '@/api/supabaseClient';

export const SITE_CONTENT_KEY = 'site_content';

export const DEFAULT_SITE_CONTENT = {
  site_name: 'Community Reviews',
  logo_text: 'CR',
  nav_items: 'Home:/\nForum:/forum\nReviews:/reviews\nSurveys:/surveys',
  hero_heading: 'Honest reviews. Real discussions.',
  hero_subtext: 'Join a community that shares your interests — read and write reviews, take part in surveys, and discuss what matters to you.',
  hero_cta_text: 'Get started',
  footer_text: `© ${new Date().getFullYear()} Community Reviews. All rights reserved.`,
  footer_links: 'About:/about\nPrivacy Policy:/privacy\nTerms of Service:/terms\nContact:/contact\nLatest Reviews Feed:/feed',
};

// Parses "Label:/path" lines into [{ label, path }]
export const parseLinkList = (text) =>
  (text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(':');
      if (idx === -1) return { label: line, path: '/' };
      return { label: line.slice(0, idx).trim(), path: line.slice(idx + 1).trim() || '/' };
    });

export function useSiteContent() {
  const { data } = useQuery({
    queryKey: ['site-settings', SITE_CONTENT_KEY],
    queryFn: async () => {
      const rows = await db.entities.SiteSetting.filter({ key: SITE_CONTENT_KEY }, '', 1);
      return rows[0]?.value || null;
    },
    staleTime: 5 * 60 * 1000,
  });

  const content = { ...DEFAULT_SITE_CONTENT, ...(data || {}) };

  return {
    ...content,
    navLinks: parseLinkList(content.nav_items),
    footerLinks: parseLinkList(content.footer_links),
  };
}
