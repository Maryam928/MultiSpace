import { Logo } from '../layout/Logo';
import Spinner from './Spinner';

/** Branded full-screen loading state, shown while the saved session is being restored. */
export default function FullPageLoader({ label = 'Loading…' }) {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div role="status" aria-live="polite" className="flex flex-col items-center gap-5">
        <Logo asStatic />
        <div className="flex items-center gap-2 text-sm text-ink-500 dark:text-ink-400">
          <Spinner className="size-4 text-brand-500" />
          {label}
        </div>
      </div>
    </div>
  );
}
