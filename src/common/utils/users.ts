import { Id } from '../interfaces/common';

export function hasUser(userIds: readonly Id[] | undefined, userId: Id | undefined): boolean {
  if (!userIds || userId === undefined) {
    return false;
  }
  return userIds.some((id) => String(id) === String(userId));
}

export function buildToggleUserDto(userId: Id, isMember: boolean): { add: number[]; remove: number[] } {
  const isBlankString = typeof userId === 'string' && userId.trim() === '';
  const numericId = Number(userId);
  if (isBlankString || Number.isNaN(numericId) || !Number.isFinite(numericId)) {
    throw new Error('Invalid user id');
  }
  return isMember ? { add: [], remove: [numericId] } : { add: [numericId], remove: [] };
}

export function getUserInitials(name?: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed) {
    return '?';
  }

  const base = trimmed.split('@')[0] || trimmed;
  const parts = base.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return base.slice(0, 2).toUpperCase();
}

export function getAvatarLabel(
  userId: Id,
  currentUser: { id: Id; username: string } | null
): { label: string; title: string } {
  if (currentUser && String(userId) === String(currentUser.id)) {
    return {
      label: getUserInitials(currentUser.username),
      title: currentUser.username,
    };
  }

  const strId = String(userId);
  return {
    label: strId.length <= 3 ? strId : strId.slice(-2),
    title: `User #${strId}`,
  };
}
