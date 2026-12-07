import { AvatarUser, Id, IUser, UpdateUsersDto } from '../interfaces/common';

export function hasUser(userIds: readonly Id[] | undefined, userId: Id | undefined): boolean {
  if (!userIds || userId === undefined) {
    return false;
  }
  return userIds.some((id) => String(id) === String(userId));
}

export function isValidAvatarUser(user: Partial<AvatarUser> | null | undefined): user is AvatarUser {
  if (!user || typeof user !== 'object') {
    return false;
  }
  if (typeof user.id === 'number') {
    return Number.isFinite(user.id);
  }
  if (typeof user.id === 'string') {
    return user.id.trim() !== '';
  }
  return false;
}

export function buildToggleUserDto(userId: Id, isMember: boolean): UpdateUsersDto {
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

export function getAvatarLabel(user: AvatarUser): { label: string; title: string } {
  const trimmedUsername = user.username?.trim();
  if (trimmedUsername) {
    return {
      label: getUserInitials(trimmedUsername),
      title: trimmedUsername,
    };
  }

  const strId = String(user.id);
  return {
    label: strId.length <= 3 ? strId : strId.slice(-2),
    title: `User #${strId}`,
  };
}

export function resolveUsersByIds(
  userIds: readonly Id[] | undefined,
  knownUsers: readonly Partial<AvatarUser>[] = []
): AvatarUser[] {
  if (!userIds || userIds.length === 0) {
    return [];
  }

  const usersById = new Map<string, string>();
  knownUsers.forEach((user) => {
    if (!isValidAvatarUser(user)) {
      return;
    }
    const trimmedUsername = user.username?.trim();
    if (!trimmedUsername) {
      return;
    }
    const key = String(user.id);
    if (!usersById.has(key)) {
      usersById.set(key, trimmedUsername);
    }
  });

  return userIds.map((userId) => {
    const matchedUsername = usersById.get(String(userId));
    return matchedUsername ? { id: userId, username: matchedUsername } : { id: userId };
  });
}

export function toggleUserInList(
  users: readonly Partial<AvatarUser>[] | undefined,
  user: IUser,
  isMember: boolean
): AvatarUser[] {
  const validUsers = (users ?? []).filter(isValidAvatarUser);
  if (isMember) {
    return validUsers.filter((item) => String(item.id) !== String(user.id));
  }
  if (validUsers.some((item) => String(item.id) === String(user.id))) {
    return validUsers;
  }
  return [...validUsers, { id: user.id, username: user.username }];
}
