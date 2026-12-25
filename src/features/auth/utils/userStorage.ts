import { UserDto } from '../types/auth.dto';

const KEY = 'auth.user';
const storage = localStorage;

const userStorage = {
  store(user: UserDto): void {
    storage.setItem(KEY, JSON.stringify(user));
  },
  get(): UserDto | null {
    const raw = storage.getItem(KEY);
    if (raw === null) {
      return null;
    }

    try {
      return JSON.parse(raw) as UserDto;
    } catch {
      storage.removeItem(KEY);
      return null;
    }
  },
  clear(): void {
    storage.removeItem(KEY);
  },
};

export default userStorage;
