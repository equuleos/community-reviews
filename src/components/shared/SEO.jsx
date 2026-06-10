import { Helmet } from "react-helmet-async";

const SITE_NAME = "Community Reviews";
const DEFAULT_DESCRIPTION =
  "Read and write honest reviews, join discussions, and connect with a community that shares your interests.";
const DEFAULT_IMAGE = "/og-image.png";

export default function SEO({ title, description, image, url, noindex = false }) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Honest Reviews, Real Discussions`;
  const desc = description || DEFAULT_DESCRIPTION;
  const ogImage = image || DEFAULT_IMAGE;
  const canonical = url || (typeof window !== "undefined" ? window.location.href : undefined);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      {canonical && <link rel="canonical" href={canonical} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:image" content={ogImage} />
      {canonical && <meta property="og:url" content={canonical} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={ogImage} />
    </Helmet>
  );
}
