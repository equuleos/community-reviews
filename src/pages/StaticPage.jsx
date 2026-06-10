import SEO from '@/components/shared/SEO';

// Reusable shell for simple content pages (About, Privacy, Terms, Contact)
export default function StaticPage({ title, children }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <SEO title={title} />
      <article className="prose prose-invert max-w-none">
        <h1 className="font-heading font-bold text-3xl mb-6">{title}</h1>
        <div className="space-y-4 text-muted-foreground leading-relaxed">{children}</div>
      </article>
    </div>
  );
}
