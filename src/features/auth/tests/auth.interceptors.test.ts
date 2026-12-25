import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { configureStore } from '@reduxjs/toolkit';
import api from '../../../api/request';
import { GeneralApiError } from '../../../api/GeneralApiError';
import authReducer from '../data/auth.slice';
import { authService } from '../data/auth.service';
import { setupAuthInterceptors } from '../data/auth.interceptors';
import tokenStorage from '../utils/tokenStorage';
import userStorage from '../utils/userStorage';
import { TokensDto } from '../types/auth.dto';

jest.mock('nprogress', () => ({
  configure: jest.fn(),
  start: jest.fn(),
  done: jest.fn(),
}));

const INITIAL_TOKENS: TokensDto = {
  token: 'expired-access',
  refreshToken: 'valid-refresh',
};

const NEW_TOKENS: TokensDto = {
  token: 'new-access',
  refreshToken: 'new-refresh',
};

function createOkResponse<T>(config: InternalAxiosRequestConfig, data: T): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  };
}

function createErrorResponse(config: InternalAxiosRequestConfig, status: number, data: unknown): AxiosError {
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, undefined, {
    status,
    statusText: 'Error',
    headers: {},
    config,
    data,
  });
}

function createTestStore(tokens: TokensDto | null = INITIAL_TOKENS): ReturnType<
  typeof configureStore<{
    auth: ReturnType<typeof authReducer>;
  }>
> {
  return configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        tokens,
        user: tokens ? { id: 1, username: 'alice' } : null,
        isLoading: false,
      },
    },
  });
}

describe('auth interceptors', () => {
  const originalAdapter = api.defaults.adapter;
  let cleanup: (() => void) | null = null;

  afterEach(() => {
    cleanup?.();
    cleanup = null;
    api.defaults.adapter = originalAdapter;
    localStorage.clear();
    jest.restoreAllMocks();
  });

  it('attaches Authorization header on regular requests and omits it when skipAuthRefresh is true', async () => {
    const store = createTestStore();
    tokenStorage.store(INITIAL_TOKENS);
    cleanup = setupAuthInterceptors(store.dispatch);

    const seenHeaders: Array<{ url?: string; auth: unknown }> = [];
    api.defaults.adapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
      seenHeaders.push({
        url: config.url,
        auth: config.headers.get('Authorization'),
      });
      return createOkResponse(config, { ok: true });
    };

    await api.get('/boards');
    await authService.login({ email: 'a@b.co', password: 'secret' });

    expect(seenHeaders).toEqual([
      { url: '/boards', auth: 'Bearer expired-access' },
      { url: '/login', auth: undefined },
    ]);
  });

  it('refreshes tokens on 401, updates storage and Redux, retries with new token, and returns unwrapped data', async () => {
    const store = createTestStore();
    tokenStorage.store(INITIAL_TOKENS);
    cleanup = setupAuthInterceptors(store.dispatch);

    const calls: Array<{ url?: string; auth: unknown; isRetry?: boolean; data?: unknown }> = [];
    api.defaults.adapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
      calls.push({
        url: config.url,
        auth: config.headers.get('Authorization'),
        isRetry: config.isRetry,
        data: config.data ? JSON.parse(String(config.data)) : undefined,
      });

      if (config.url === '/refresh') {
        return createOkResponse(config, NEW_TOKENS);
      }

      if (config.url === '/boards' && !config.isRetry) {
        return Promise.reject(createErrorResponse(config, 401, { error: 'Token expired' }));
      }

      return createOkResponse(config, { boards: [{ id: 1 }] });
    };

    const result = await api.get<{ boards: Array<{ id: number }> }>('/boards');

    expect(result).toEqual({ boards: [{ id: 1 }] });
    expect(tokenStorage.get()).toEqual(NEW_TOKENS);
    expect(store.getState().auth.tokens).toEqual(NEW_TOKENS);
    expect(calls).toEqual([
      { url: '/boards', auth: 'Bearer expired-access', isRetry: undefined, data: undefined },
      { url: '/refresh', auth: undefined, isRetry: undefined, data: { refreshToken: 'valid-refresh' } },
      { url: '/boards', auth: 'Bearer new-access', isRetry: true, data: undefined },
    ]);
  });

  it('uses a single refresh request for concurrent 401 responses and retries all requests', async () => {
    const store = createTestStore();
    tokenStorage.store(INITIAL_TOKENS);
    cleanup = setupAuthInterceptors(store.dispatch);

    let refreshCount = 0;
    api.defaults.adapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
      if (config.url === '/refresh') {
        refreshCount++;
        return createOkResponse(config, NEW_TOKENS);
      }

      if (!config.isRetry) {
        return Promise.reject(createErrorResponse(config, 401, { error: 'Token expired' }));
      }

      expect(config.headers.get('Authorization')).toBe('Bearer new-access');
      return createOkResponse(config, { path: config.url });
    };

    const [boardsRes, userRes] = await Promise.all([api.get('/boards'), api.get('/user')]);

    expect(refreshCount).toBe(1);
    expect(boardsRes).toEqual({ path: '/boards' });
    expect(userRes).toEqual({ path: '/user' });
  });

  it('does not refresh or logout on 401 from skipAuthRefresh requests (e.g. login)', async () => {
    const store = createTestStore(null);
    cleanup = setupAuthInterceptors(store.dispatch);

    const clearSpy = jest.spyOn(tokenStorage, 'clear');
    const urls: Array<string | undefined> = [];

    api.defaults.adapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
      urls.push(config.url);
      return Promise.reject(createErrorResponse(config, 401, { error: 'Invalid credentials' }));
    };

    await expect(authService.login({ email: 'a@b.co', password: 'wrong' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      message: 'Invalid credentials',
    });

    expect(urls).toEqual(['/login']);
    expect(clearSpy).not.toHaveBeenCalled();
  });

  it('logs out exactly once and rejects all concurrent requests when refresh fails', async () => {
    const store = createTestStore();
    tokenStorage.store(INITIAL_TOKENS);
    userStorage.store({ id: 1, username: 'alice' });
    cleanup = setupAuthInterceptors(store.dispatch);

    const clearTokensSpy = jest.spyOn(tokenStorage, 'clear');

    api.defaults.adapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
      if (config.url === '/refresh') {
        return Promise.reject(createErrorResponse(config, 401, { error: 'Refresh expired' }));
      }
      return Promise.reject(createErrorResponse(config, 401, { error: 'Token expired' }));
    };

    const results = await Promise.allSettled([api.get('/boards'), api.get('/user')]);

    expect(results[0].status).toBe('rejected');
    expect(results[1].status).toBe('rejected');
    if (results[0].status === 'rejected') {
      expect(results[0].reason).toBeInstanceOf(GeneralApiError);
    }

    expect(clearTokensSpy).toHaveBeenCalledTimes(1);
    expect(tokenStorage.get()).toBeNull();
    expect(userStorage.get()).toBeNull();
    expect(store.getState().auth.tokens).toBeNull();
    expect(store.getState().auth.user).toBeNull();
  });

  it('does not loop when the retried request also returns 401', async () => {
    const store = createTestStore();
    tokenStorage.store(INITIAL_TOKENS);
    cleanup = setupAuthInterceptors(store.dispatch);

    let refreshCount = 0;
    let boardsCount = 0;

    api.defaults.adapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
      if (config.url === '/refresh') {
        refreshCount++;
        return createOkResponse(config, NEW_TOKENS);
      }

      boardsCount++;
      return Promise.reject(createErrorResponse(config, 401, { error: 'Still unauthorized' }));
    };

    await expect(api.get('/boards')).rejects.toMatchObject({
      status: 401,
      message: 'Still unauthorized',
    });

    expect(refreshCount).toBe(1);
    expect(boardsCount).toBe(2);
  });
});
