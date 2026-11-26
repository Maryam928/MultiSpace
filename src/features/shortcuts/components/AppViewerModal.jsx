import { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  AppWindow,
  Globe,
  ShieldCheck,
  Maximize2,
  Minimize2,
  Lock,
  Sparkles,
  Layers,
  ArrowRight,
} from 'lucide-react';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { APP_ICONS_MAP } from './IconPicker';
import { getAccent } from '../../../lib/constants';
import {
  openMiniWindow,
  isSafeUrl,
  linkKind,
  displayDomain,
  getEmbedUrl,
} from './ShortcutCard';
import { cn } from '../../../utils/cn';

/**
 * Modern In-App Floating App Viewer & Companion Launcher Modal.
 * Gives users an OS-style window experience right inside MultiSpace:
 *  - Native embed player for services that support embedding (Spotify, YouTube, Calendar, etc.)
 *  - One-click "Launch in Mini-Window" which docks a clean popup window right next to MultiSpace.
 *  - Direct "Open in Full Tab" option.
 */
export default function AppViewerModal({
  open,
  onClose,
  app,
  workspaceName = '',
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open || !app) return null;

  const appName = app.app_name || app.name || 'Application';
  const appUrl = app.app_url || app.url || '';
  const IconComp = APP_ICONS_MAP[app.icon] || Globe;
  const accent = getAccent(app.color);
  const domain = displayDomain(appUrl);
  const embedUrl = getEmbedUrl(appUrl);

  const handleLaunchMini = () => {
    openMiniWindow(appUrl, appName);
  };

  const handleLaunchFullTab = () => {
    if (!isSafeUrl(appUrl)) return;
    window.open(appUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={appName}
    >
      {/* Blurred Backdrop */}
      <div
        className="absolute inset-0 bg-ink-950/60 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* OS-Style Window Box */}
      <div
        className={cn(
          'relative flex flex-col overflow-hidden rounded-3xl border border-ink-200/80 bg-white shadow-2xl transition-all duration-300 dark:border-ink-700 dark:bg-ink-900',
          isExpanded
            ? 'h-[92vh] w-[95vw] max-w-6xl'
            : embedUrl
            ? 'h-[80vh] w-full max-w-4xl'
            : 'w-full max-w-lg',
        )}
      >
        {/* OS Window Header / Title Bar */}
        <div className="flex items-center justify-between border-b border-ink-100 bg-ink-50/90 px-4 py-3 dark:border-ink-800 dark:bg-ink-850/90">
          {/* Traffic Light Dots */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="grid size-3.5 place-items-center rounded-full bg-rose-500 hover:brightness-90 transition"
              aria-label="Close window"
            />
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="grid size-3.5 place-items-center rounded-full bg-amber-400 hover:brightness-90 transition"
              aria-label="Toggle window size"
            />
            <button
              type="button"
              onClick={handleLaunchMini}
              className="grid size-3.5 place-items-center rounded-full bg-mint-500 hover:brightness-90 transition"
              title="Pop out mini window"
              aria-label="Pop out mini window"
            />
          </div>

          {/* Centered URL & Title Badge */}
          <div className="flex items-center gap-2 rounded-xl border border-ink-200/60 bg-white px-3 py-1 shadow-2xs dark:border-ink-700 dark:bg-ink-800">
            <Lock className="size-3 text-mint-500" />
            <span className="font-semibold text-xs text-ink-800 dark:text-ink-100">
              {appName}
            </span>
            <span className="text-[11px] text-ink-400 font-mono">({domain})</span>
          </div>

          {/* Window Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleLaunchMini}
              title="Open as side floating window"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-600 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-950/40 transition"
            >
              <AppWindow className="size-3.5" />
              <span className="hidden sm:inline">Mini Window</span>
            </button>

            <button
              type="button"
              onClick={handleLaunchFullTab}
              title="Open full tab"
              className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200 transition"
            >
              <ExternalLink className="size-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200 transition"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Window Body */}
        {embedUrl ? (
          <div className="relative flex-1 w-full bg-ink-950">
            <iframe
              src={embedUrl}
              title={appName}
              className="size-full border-0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="relative flex flex-col items-center justify-center p-8 text-center overflow-y-auto">
            {/* Glow backdrop */}
            <div
              className={cn(
                'pointer-events-none absolute -top-12 size-48 rounded-full blur-3xl opacity-40',
                accent.soft,
              )}
            />

            {/* App Icon */}
            <div
              className={cn(
                'relative grid size-20 place-items-center rounded-3xl bg-gradient-to-br text-white shadow-soft transition-transform hover:scale-105',
                accent.gradient,
              )}
            >
              <IconComp className="size-10" />
            </div>

            {/* App Titles & Space Badge */}
            <h3 className="mt-4 text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
              {appName}
            </h3>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <Badge tone={accent.label === 'Purple' ? 'brand' : 'sky'}>
                {linkKind(appUrl)}
              </Badge>
              {workspaceName && (
                <span className="text-xs text-ink-500 dark:text-ink-400 font-medium">
                  Assigned to: <strong>{workspaceName}</strong>
                </span>
              )}
            </div>

            <p className="mt-2 font-mono text-xs text-ink-400" dir="ltr">
              {appUrl}
            </p>

            {/* Action Buttons Box */}
            <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 w-full max-w-sm">
              <Button
                variant="primary"
                icon={AppWindow}
                onClick={() => {
                  handleLaunchMini();
                  onClose();
                }}
                className="w-full justify-center text-sm py-2.5"
              >
                Launch in Mini-Window
              </Button>

              <Button
                variant="secondary"
                iconEnd={ExternalLink}
                onClick={handleLaunchFullTab}
                className="w-full justify-center text-sm py-2.5"
              >
                Open Full Tab
              </Button>
            </div>

            {/* Explanatory Info Card */}
            <div className="mt-6 w-full max-w-md rounded-2xl border border-ink-100 bg-ink-50/70 p-3.5 text-start text-xs text-ink-600 dark:border-ink-800 dark:bg-ink-850/60 dark:text-ink-300">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="size-4 shrink-0 text-mint-500 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-ink-900 dark:text-ink-100">
                    Smart Floating Companion:
                  </p>
                  <p className="leading-relaxed text-[11px] text-ink-500 dark:text-ink-400">
                    <strong>Mini-Window</strong> opens {appName} as a clean, standalone floating window docked right next to MultiSpace on your screen, allowing you to multi-task without leaving your workspace.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
