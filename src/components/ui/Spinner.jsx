import { LoaderCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

/** Spinning loader. Decorative by default; wrap it in role="status" text for screen readers. */
export default function Spinner({ className }) {
  return <LoaderCircle className={cn('size-4 animate-spin', className)} aria-hidden="true" />;
}
