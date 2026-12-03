import { buildToggleUserDto, getAvatarLabel, getUserInitials, hasUser } from '../users';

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
  const currentUser = { id: 7, username: 'kateryna.kunieva@gmail.com' };

  it('returns initials and username for current user', () => {
    expect(getAvatarLabel('7', currentUser)).toEqual({
      label: 'KK',
      title: 'kateryna.kunieva@gmail.com',
    });
  });

  it('returns id label and fallback title for other users', () => {
    expect(getAvatarLabel(15, currentUser)).toEqual({
      label: '15',
      title: 'User #15',
    });
    expect(getAvatarLabel(12345, currentUser)).toEqual({
      label: '45',
      title: 'User #12345',
    });
  });
});
