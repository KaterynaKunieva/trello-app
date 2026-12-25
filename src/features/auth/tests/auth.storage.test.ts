import { tokenStorage, userStorage } from '../data/auth.storage';

describe('auth storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('tokenStorage', () => {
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

  describe('userStorage', () => {
    it('returns null when empty', () => {
      expect(userStorage.get()).toBeNull();
    });

    it('stores and retrieves user', () => {
      const user = { id: 1, username: 'alice' };
      userStorage.store(user);

      expect(userStorage.get()).toEqual(user);
    });

    it('clears stored user', () => {
      userStorage.store({ id: 1, username: 'alice' });
      userStorage.clear();

      expect(userStorage.get()).toBeNull();
    });

    it('returns null and removes item on corrupted JSON', () => {
      localStorage.setItem('auth.user', '{bad json');

      expect(userStorage.get()).toBeNull();
      expect(localStorage.getItem('auth.user')).toBeNull();
    });
  });
});
