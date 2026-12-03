import { TokensDto } from '../types/auth.dto';

const KEY = 'auth.tokens';
const storage = localStorage;

const tokenStorage = {
  store(tokens: TokensDto): void {
    storage.setItem(KEY, JSON.stringify(tokens));
  },
  get(): TokensDto | null {
    const raw = storage.getItem(KEY);
    if (raw === null) {
      return null;
    }

    try {
      return JSON.parse(raw) as TokensDto;
    } catch {
      storage.removeItem(KEY);
      return null;
    }
  },
  clear(): void {
    storage.removeItem(KEY);
  },
};

export default tokenStorage;
