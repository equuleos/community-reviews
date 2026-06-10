import { Link } from 'react-router-dom';
import { useSiteContent } from '@/hooks/useSiteContent';

export default function Footer() {
  const { site_name, footer_text, footerLinks } = useSiteContent();

  return (
    <footer className="border-t border-border mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm text-muted-foreground text-center sm:text-left">
          <p className="font-medium text-foreground">{site_name}</p>
          <p>{footer_text}</p>
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
          {footerLinks.map(({ label, path }) => (
            <Link key={path} to={path} className="text-muted-foreground hover:text-foreground transition-colors">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
