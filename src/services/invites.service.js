/**
 * Space invites.
 * Owners invite by email. Invitees accept inside the app after they sign in
 * with that same email. There is no separate invite email.
 */
import { supabase } from '../lib/supabase';

function missingClient() {
  return { data: null, error: new Error('Supabase client is not configured') };
}

function normalizeRpcError(error) {
  if (!error) return null;
  const message = error.message || 'Request failed';
  if (message.includes('invite_to_workspace') || message.includes('list_my_invites') || error.code === 'PGRST202') {
    return new Error('Space invites are not set up in Supabase yet. Run the space invites SQL migration, then try again.');
  }
  return new Error(message.replace(/^.*ERROR:\s*/, ''));
}

export function parseInviteEmails(raw) {
  const parts = String(raw || '')
    .split(/[\s,;]+/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(parts)].slice(0, 10);
}

export async function inviteToWorkspace(workspaceId, emails) {
  if (!supabase) return missingClient();
  const res = await supabase.rpc('invite_to_workspace', {
    p_workspace_id: workspaceId,
    p_emails: emails,
  });
  return { data: res.data || [], error: normalizeRpcError(res.error) };
}

export async function listMyInvites() {
  if (!supabase) return { data: [], error: null };
  const res = await supabase.rpc('list_my_invites');
  if (res.error) {
    if (res.error.code === 'PGRST202' || /list_my_invites/.test(res.error.message || '')) {
      return { data: [], error: null };
    }
    return { data: [], error: normalizeRpcError(res.error) };
  }
  return { data: Array.isArray(res.data) ? res.data : [], error: null };
}

export async function listSpacePeople(workspaceId) {
  if (!supabase || !workspaceId) return { data: null, error: null };
  const res = await supabase.rpc('list_space_people', { p_workspace_id: workspaceId });
  return { data: res.data, error: normalizeRpcError(res.error) };
}

export async function respondToInvite(inviteId, accept) {
  if (!supabase) return missingClient();
  const res = await supabase.rpc('respond_to_invite', {
    p_invite_id: inviteId,
    p_accept: accept,
  });
  return { data: res.data, error: normalizeRpcError(res.error) };
}

export async function revokeInvite(inviteId) {
  if (!supabase) return missingClient();
  const res = await supabase.rpc('revoke_invite', { p_invite_id: inviteId });
  return { data: res.data, error: normalizeRpcError(res.error) };
}

export async function removeSpaceMember(workspaceId, userId) {
  if (!supabase) return missingClient();
  const res = await supabase.rpc('remove_space_member', {
    p_workspace_id: workspaceId,
    p_user_id: userId,
  });
  return { data: res.data, error: normalizeRpcError(res.error) };
}

export async function leaveSpace(workspaceId) {
  if (!supabase) return missingClient();
  const res = await supabase.rpc('leave_space', { p_workspace_id: workspaceId });
  return { data: res.data, error: normalizeRpcError(res.error) };
}
