import { TokensDto, UserDto } from '../types/auth.dto';

interface StorageAdapter<T> {
  store(value: T): void;
  get(): T | null;
  clear(): void;
}

function createStorage<T>(key: string): StorageAdapter<T> {
  return {
    store(value: T): void {
      localStorage.setItem(key, JSON.stringify(value));
    },
    get(): T | null {
      const raw = localStorage.getItem(key);
      if (raw === null) {
        return null;
      }

      try {
        return JSON.parse(raw) as T;
      } catch {
        localStorage.removeItem(key);
        return null;
      }
    },
    clear(): void {
      localStorage.removeItem(key);
    },
  };
}

export const tokenStorage = createStorage<TokensDto>('auth.tokens');
export const userStorage = createStorage<UserDto>('auth.user');
