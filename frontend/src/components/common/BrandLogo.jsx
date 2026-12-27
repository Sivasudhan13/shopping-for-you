import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function BrandLogo({ compact = false }) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 group focus:outline-none"
      aria-label="SHOPPING FOR YOU Home"
    >
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-dark text-primary-contrast flex items-center justify-center shadow-md group-hover:scale-105 transition-transform shrink-0">
        <Sparkles strokeWidth={2.3} className="w-5 h-5" />
      </div>
      <div className="leading-tight">
        <span className="block font-display font-extrabold tracking-tight text-base sm:text-xl text-primary-dark drop-shadow-sm">
          SHOPPING FOR YOU
        </span>
        {!compact && (
          <span className="hidden sm:block text-[10px] font-bold tracking-widest uppercase text-text-muted">
            Your Style, Your Choice!
          </span>
        )}
      </div>
    </Link>
  );
}
