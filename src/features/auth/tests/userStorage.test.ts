import userStorage from '../utils/userStorage';

describe('userStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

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
