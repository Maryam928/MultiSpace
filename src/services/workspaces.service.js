/**
 * MultiSpace · Workspace (Space) Service
 * ---------------------------------------
 * Handles all database interactions for spaces/workspaces with Supabase.
 * Respects Row Level Security and filters by user_id.
 */
import { supabase } from '../lib/supabase';

const WORKSPACE_COLUMNS = 'id, user_id, name, description, icon, color, type, is_archived, created_at, updated_at';

export const DEFAULT_STARTER_SPACES = [
  {
    name: 'Study',
    type: 'study',
    color: 'sky',
    icon: 'book-open',
    description: 'Operating systems, databases and exam prep.',
  },
  {
    name: 'Coding',
    type: 'coding',
    color: 'violet',
    icon: 'braces',
    description: 'MultiSpace itself, side projects and practice repos.',
  },
  {
    name: 'Work',
    type: 'work',
    color: 'peach',
    icon: 'briefcase',
    description: 'Internship tasks, meetings and reports.',
  },
  {
    name: 'Personal',
    type: 'personal',
    color: 'mint',
    icon: 'heart',
    description: 'Health, errands, reading and family plans.',
  },
];

/**
 * Fetches all active workspaces for a user.
 */
export async function getMyWorkspaces(userId) {
  if (!supabase || !userId) return { data: [], error: null };
  return supabase
    .from('workspaces')
    .select(WORKSPACE_COLUMNS)
    .eq('is_archived', false)
    .order('created_at', { ascending: true });
}

/**
 * Fetches a single workspace by ID for a user.
 */
export async function getWorkspaceById(workspaceId) {
  if (!supabase || !workspaceId) return { data: null, error: null };
  return supabase.from('workspaces').select(WORKSPACE_COLUMNS).eq('id', workspaceId).maybeSingle();
}

/**
 * Creates a new space in Supabase.
 */
export async function createWorkspace({ userId, name, description, icon, color, type }) {
  if (!supabase) return { data: null, error: new Error('Supabase client is not configured') };

  const row = {
    user_id: userId,
    name: (name || '').trim(),
    description: description ? description.trim() : null,
    icon: icon || 'folder',
    color: color || 'violet',
    type: type || 'custom',
    is_archived: false,
  };

  return supabase
    .from('workspaces')
    .insert(row)
    .select(WORKSPACE_COLUMNS)
    .single();
}

/**
 * Updates an existing space in Supabase.
 */
export async function updateWorkspace(workspaceId, userId, patch) {
  if (!supabase) return { data: null, error: new Error('Supabase client is not configured') };

  const updates = {
    updated_at: new Date().toISOString(),
  };

  if (patch.name !== undefined) updates.name = patch.name.trim();
  if (patch.description !== undefined) updates.description = patch.description ? patch.description.trim() : null;
  if (patch.icon !== undefined) updates.icon = patch.icon;
  if (patch.color !== undefined) updates.color = patch.color;
  if (patch.type !== undefined) updates.type = patch.type;
  if (patch.is_archived !== undefined) updates.is_archived = Boolean(patch.is_archived);

  return supabase
    .from('workspaces')
    .update(updates)
    .eq('id', workspaceId)
    .eq('user_id', userId)
    .select(WORKSPACE_COLUMNS)
    .single();
}

/**
 * Deletes a space and its cascading records from Supabase.
 */
export async function deleteWorkspace(workspaceId, userId) {
  if (!supabase) return { data: null, error: new Error('Supabase client is not configured') };

  return supabase
    .from('workspaces')
    .delete()
    .eq('id', workspaceId)
    .eq('user_id', userId);
}

/**
 * Seeds default starter spaces for a user if they have no spaces yet.
 */
export async function seedDefaultWorkspaces(userId) {
  if (!supabase || !userId) return { data: [], error: null };

  const starterRows = DEFAULT_STARTER_SPACES.map((space) => ({
    user_id: userId,
    ...space,
    is_archived: false,
  }));

  return supabase
    .from('workspaces')
    .insert(starterRows)
    .select(WORKSPACE_COLUMNS);
}
