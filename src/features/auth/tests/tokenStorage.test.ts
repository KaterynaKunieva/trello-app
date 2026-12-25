import tokenStorage from '../utils/tokenStorage';

describe('tokenStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null when empty', () => {
    expect(tokenStorage.get()).toBeNull();
  });

  it('stores and retrieves tokens', () => {
    const tokens = { token: 'access-1', refreshToken: 'refresh-1' };
    tokenStorage.store(tokens);

    expect(tokenStorage.get()).toEqual(tokens);
  });

  it('clears stored tokens', () => {
    tokenStorage.store({ token: 'access-1', refreshToken: 'refresh-1' });
    tokenStorage.clear();

    expect(tokenStorage.get()).toBeNull();
  });

  it('returns null and removes item on corrupted JSON', () => {
    localStorage.setItem('auth.tokens', '{bad json');

    expect(tokenStorage.get()).toBeNull();
    expect(localStorage.getItem('auth.tokens')).toBeNull();
  });
});
