import {
  buildToggleUserDto,
  getAvatarLabel,
  getUserInitials,
  hasUser,
  isValidAvatarUser,
  resolveUsersByIds,
  toggleUserInList,
} from '../users';

describe('hasUser', () => {
  it('matches numbers and strings by value', () => {
    expect(hasUser([1, 2, 3], '2')).toBe(true);
    expect(hasUser(['10', '20'], 10)).toBe(true);
  });

  it('returns false when user is absent or inputs are undefined', () => {
    expect(hasUser([1, 2], 3)).toBe(false);
    expect(hasUser(undefined, 1)).toBe(false);
    expect(hasUser([1, 2], undefined)).toBe(false);
  });
});

describe('buildToggleUserDto', () => {
  it('builds add payload with numeric id when user is not a member', () => {
    const dto = buildToggleUserDto('42', false);
    expect(dto).toEqual({ add: [42], remove: [] });
    expect(typeof dto.add[0]).toBe('number');
  });

  it('builds remove payload with numeric id when user is already a member', () => {
    expect(buildToggleUserDto(42, true)).toEqual({ add: [], remove: [42] });
  });

  it('throws on invalid or empty user id', () => {
    expect(() => buildToggleUserDto('abc', false)).toThrow('Invalid user id');
    expect(() => buildToggleUserDto('', false)).toThrow('Invalid user id');
  });
});

describe('getUserInitials', () => {
  it.each([
    ['John Doe', 'JD'],
    ['alice@example.com', 'AL'],
    ['kateryna.kunieva@gmail.com', 'KK'],
    ['', '?'],
    [undefined, '?'],
  ])('%s -> %s', (name, expected) => {
    expect(getUserInitials(name)).toBe(expected);
  });
});

describe('getAvatarLabel', () => {
  it('returns initials and username when username is present', () => {
    expect(getAvatarLabel({ id: '7', username: 'kateryna.kunieva@gmail.com' })).toEqual({
      label: 'KK',
      title: 'kateryna.kunieva@gmail.com',
    });
  });

  it('returns id label and fallback title when username is missing or blank', () => {
    expect(getAvatarLabel({ id: 15 })).toEqual({
      label: '15',
      title: 'User #15',
    });
    expect(getAvatarLabel({ id: 15, username: '   ' })).toEqual({
      label: '15',
      title: 'User #15',
    });
    expect(getAvatarLabel({ id: 12345 })).toEqual({
      label: '45',
      title: 'User #12345',
    });
  });
});

describe('resolveUsersByIds', () => {
  it('returns empty array when userIds is undefined or empty', () => {
    expect(resolveUsersByIds(undefined, [{ id: 1, username: 'Alice' }])).toEqual([]);
    expect(resolveUsersByIds([], [{ id: 1, username: 'Alice' }])).toEqual([]);
  });

  it('resolves known users across number and string id types and keeps unknown ids', () => {
    const knownUsers = [
      { id: 1, username: 'Alice Smith' },
      { id: '2', username: 'bob@example.com' },
    ];

    expect(resolveUsersByIds(['1', 2, 99], knownUsers)).toEqual([
      { id: '1', username: 'Alice Smith' },
      { id: 2, username: 'bob@example.com' },
      { id: 99 },
    ]);
  });

  it('prefers the first matching entry in knownUsers', () => {
    const knownUsers = [
      { id: 7, username: 'Fresh Name' },
      { id: '7', username: 'Fallback Name' },
    ];

    expect(resolveUsersByIds([7], knownUsers)).toEqual([{ id: 7, username: 'Fresh Name' }]);
  });

  it('ignores malformed entries like {} in knownUsers', () => {
    const knownUsers = [{}, { id: 1, username: 'Alice' }];

    expect(resolveUsersByIds([1, 2], knownUsers)).toEqual([{ id: 1, username: 'Alice' }, { id: 2 }]);
  });
});

describe('isValidAvatarUser', () => {
  it('returns false for empty objects, nullish values, and invalid ids', () => {
    expect(isValidAvatarUser({})).toBe(false);
    expect(isValidAvatarUser(null)).toBe(false);
    expect(isValidAvatarUser(undefined)).toBe(false);
    expect(isValidAvatarUser({ id: '' })).toBe(false);
    expect(isValidAvatarUser({ id: '   ' })).toBe(false);
    expect(isValidAvatarUser({ id: Number.NaN })).toBe(false);
  });

  it('returns true for objects with valid numeric or non-empty string id', () => {
    expect(isValidAvatarUser({ id: 1 })).toBe(true);
    expect(isValidAvatarUser({ id: '7', username: 'Alice' })).toBe(true);
  });
});

describe('toggleUserInList', () => {
  const me = { id: 7, username: 'Jane Doe' };

  it('adds current user when not a member and filters malformed entries', () => {
    expect(toggleUserInList(undefined, me, false)).toEqual([me]);
    expect(toggleUserInList([{}], me, false)).toEqual([me]);
    expect(toggleUserInList([{ id: 1, username: 'Alice' }], me, false)).toEqual([{ id: 1, username: 'Alice' }, me]);
  });

  it('does not duplicate if user is already in the list', () => {
    expect(toggleUserInList([{ id: '7', username: 'Jane Doe' }], me, false)).toEqual([
      { id: '7', username: 'Jane Doe' },
    ]);
  });

  it('removes user when isMember is true and keeps other valid members', () => {
    expect(
      toggleUserInList(
        [
          { id: 1, username: 'Alice' },
          { id: '7', username: 'Jane Doe' },
        ],
        me,
        true
      )
    ).toEqual([{ id: 1, username: 'Alice' }]);
  });
});
