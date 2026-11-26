import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';

/**
 * Brand mark. `to` sets where it links; `asStatic` renders it without a link;
 * `tone="onDark"` is the white version for coloured backgrounds.
 */
export function Logo({ to = '/app', tone = 'default', asStatic = false }) {
  const onDark = tone === 'onDark';
  const content = (
    <>
      <span
        className={cn(
          'grid size-9 grid-cols-2 gap-0.5 rounded-xl p-2',
          onDark ? 'bg-white/20 ring-1 ring-white/30 backdrop-blur' : 'bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow',
        )}
      >
        <span className="rounded-[3px] bg-white" />
        <span className="rounded-[3px] bg-white/70" />
        <span className="rounded-[3px] bg-white/70" />
        <span className="rounded-[3px] bg-white/45" />
      </span>
      <span className={cn('text-lg font-extrabold tracking-tight', onDark ? 'text-white' : 'text-ink-900 dark:text-white')}>
        Multi<span className={onDark ? 'text-white/75' : 'text-brand-600 dark:text-brand-400'}>Space</span>
      </span>
    </>
  );
  const className = 'flex items-center gap-2.5 rounded-xl px-2 py-1';
  if (asStatic) return <div className={className}>{content}</div>;
  return (
    <Link to={to} className={className}>
      {content}
    </Link>
  );
}
