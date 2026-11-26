import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { Pencil, ChevronRight, Layers, Trash2, Lock, Users } from 'lucide-react';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { SoonPill } from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import WorkspaceIcon from '../features/workspaces/components/WorkspaceIcon';
import SpaceModal from '../features/workspaces/components/SpaceModal';
import DeleteSpaceModal from '../features/workspaces/components/DeleteSpaceModal';
import SpaceIsolationModal from '../features/workspaces/components/SpaceIsolationModal';
import SpacePeopleModal from '../features/workspaces/components/SpacePeopleModal';
import { useSpaceScope } from '../features/workspaces/useSpaceScope';
import { useWorkspaces } from '../contexts/WorkspaceContext';
import { SPACE_TABS } from '../lib/navigation';
import { getAccent, PHASES } from '../lib/constants';
import { useToast } from '../contexts/ToastContext';
import { useT } from '../contexts/LanguageContext';
import { cn } from '../utils/cn';

/** Reusable frame for a space: header with accent gradient, edit/delete actions, and navigation tabs. */
export default function SpaceLayout() {
  const { workspace, workspaceId, loading } = useSpaceScope();
  const { updateSpace, deleteSpace, leaveSharedSpace } = useWorkspaces();
  const { comingSoon } = useToast();
  const { t, lang } = useT();
  const navigate = useNavigate();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isolationOpen, setIsolationOpen] = useState(false);
  const [peopleOpen, setPeopleOpen] = useState(false);

  if (loading && !workspace) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-3xl border border-ink-100 bg-white/50 p-12 text-ink-500 dark:border-ink-800 dark:bg-ink-900/50">
        <Spinner className="size-8 text-brand-500" />
        <p className="text-sm font-medium">{t('common.openingSpace')}</p>
      </div>
    );
  }

  if (!workspace) {
    return (
      <EmptyState
        icon={Layers}
        title={t('spaces.notFound')}
        description={t('spaces.notFound.hint')}
        action={
          <Link
            to="/app/spaces"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-soft hover:bg-brand-600 dark:bg-brand-600 dark:hover:bg-brand-500"
          >
            {t('spaces.backToSpaces')}
          </Link>
        }
      />
    );
  }

  const accent = getAccent(workspace.color);
  const tabs = SPACE_TABS.filter((tab) => !tab.codingOnly || workspace.type === 'coding');
  const isOwner = workspace.my_role !== 'member';

  const handleUpdate = async (data) => {
    return updateSpace(workspace.id, data);
  };

  const handleDelete = async (id) => {
    const res = await deleteSpace(id);
    if (!res?.error) {
      navigate('/app/spaces');
    }
    return res;
  };

  return (
    <div>
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-sm text-ink-500 dark:text-ink-400">
        <Link to="/app/spaces" className="transition hover:text-brand-600 dark:hover:text-brand-300">
          {t('spaces.backToSpaces')}
        </Link>
        <ChevronRight className="size-4 rtl:rotate-180" />
        <span className="font-semibold text-ink-800 dark:text-ink-100">{workspace.name}</span>
      </nav>

      {/* Space Hero Header */}
      <header
        className={cn(
          'relative mb-6 overflow-hidden rounded-[2rem] border border-ink-200/70 bg-white p-6 shadow-soft dark:border-ink-800 dark:bg-ink-900',
        )}
      >
        <div className={cn('pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r', accent.gradient)} />
        <div className={cn('pointer-events-none absolute -end-12 -top-16 size-56 rounded-full blur-3xl', accent.soft)} />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <WorkspaceIcon workspace={workspace} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
                  {workspace.name}
                </h1>
                <Badge className={cn(accent.soft, accent.text)}>{workspace.type}</Badge>
                {!isOwner && <Badge>{t('invites.shared')}</Badge>}
              </div>
              <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
                {workspace.description || t('common.noDescription')}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              icon={Users}
              onClick={() => setPeopleOpen(true)}
            >
              {isOwner ? t('invites.invite') : t('invites.people')}
            </Button>
            <Button
              size="sm"
              icon={Lock}
              variant="secondary"
              onClick={() => setIsolationOpen(true)}
              className="shadow-soft"
            >
              {lang === 'ar' ? 'وضع العزل' : 'Isolate Space'}
            </Button>
            {isOwner && (
              <Button
                variant="secondary"
                size="sm"
                icon={Pencil}
                onClick={() => setEditOpen(true)}
              >
                {t('spaces.edit')}
              </Button>
            )}
            {isOwner && (
              <Button
                variant="ghost"
                size="sm"
                icon={Trash2}
                className="text-ink-500 hover:text-rose-600 dark:hover:text-rose-400"
                onClick={() => setDeleteOpen(true)}
              >
                {t('spaces.delete')}
              </Button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label={`${workspace.name} sections`}
          className="relative -mx-2 mt-6 flex gap-1 overflow-x-auto px-2 pb-1"
        >
          {tabs.map((tab) =>
            tab.soon ? (
              <button
                key={tab.path}
                type="button"
                onClick={() => comingSoon(t(tab.key) || tab.label, PHASES[tab.soon])}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-ink-400 transition hover:bg-ink-100 dark:hover:bg-ink-800"
              >
                {t(tab.key) || tab.label} <SoonPill />
              </button>
            ) : (
              <NavLink
                key={tab.path}
                to={tab.path ? `/app/w/${workspace.id}/${tab.path}` : `/app/w/${workspace.id}`}
                end={!tab.path}
                className={({ isActive }) =>
                  cn(
                    'rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition',
                    isActive
                      ? 'bg-ink-900 text-white shadow-soft dark:bg-white dark:text-ink-900'
                      : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white',
                  )
                }
              >
                {t(tab.key) || tab.label}
              </NavLink>
            ),
          )}
        </nav>
      </header>

      {/* Active Tab Content */}
      <Outlet />

      {/* Edit Modal */}
      <SpaceModal
        open={editOpen}
        initialData={workspace}
        onClose={() => setEditOpen(false)}
        onSave={handleUpdate}
      />

      {/* Delete Confirmation Modal */}
      <DeleteSpaceModal
        open={deleteOpen}
        space={workspace}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />

      {/* Space Isolation Mode */}
      <SpaceIsolationModal
        open={isolationOpen}
        workspace={workspace}
        onClose={() => setIsolationOpen(false)}
      />

      <SpacePeopleModal
        open={peopleOpen}
        workspace={workspace}
        isOwner={isOwner}
        onClose={() => setPeopleOpen(false)}
        onLeave={async (id) => {
          const res = await leaveSharedSpace(id);
          if (!res?.error) navigate('/app/spaces');
          return res;
        }}
      />
    </div>
  );
}
