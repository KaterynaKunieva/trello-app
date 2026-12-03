import api from '../../../api/request';
import { GeneralApiError } from '../../../api/GeneralApiError';
import type { AppDispatch } from '../../../app/store';
import { TokensDto } from '../types/auth.dto';
import tokenStorage from '../utils/tokenStorage';
import { authService } from './auth.service';
import { logoutThunk, tokensRefreshed } from './auth.slice';

/**
 * Registers auth request/response interceptors on the shared API client.
 * Must be called after `src/api/request.ts` registers its base interceptors so that
 * `401` responses arrive normalized as `GeneralApiError` and retried requests return unwrapped data.
 */
export function setupAuthInterceptors(dispatch: AppDispatch): () => void {
  // Shared in-flight refresh promise across concurrent 401s (closure-scoped per setup call)
  let refreshPromise: Promise<TokensDto> | null = null;

  const refreshTokens = async (): Promise<TokensDto> => {
    const currentRefreshToken = tokenStorage.get()?.refreshToken;
    if (!currentRefreshToken) {
      dispatch(logoutThunk());
      throw new Error('No refresh token available');
    }

    try {
      const newTokens = await authService.refresh({ refreshToken: currentRefreshToken });
      tokenStorage.store(newTokens);
      dispatch(tokensRefreshed(newTokens));
      return newTokens;
    } catch (refreshErr: unknown) {
      dispatch(logoutThunk());
      throw refreshErr;
    }
  };

  const requestInterceptorId = api.interceptors.request.use((request) => {
    const authToken = tokenStorage.get()?.token;
    if (authToken && !request.skipAuthRefresh) {
      request.headers.set('Authorization', `Bearer ${authToken}`);
    }
    return request;
  });

  const responseInterceptorId = api.interceptors.response.use(undefined, async (err: unknown): Promise<unknown> => {
    if (!(err instanceof GeneralApiError) || err.status !== 401 || !err.config) {
      throw err;
    }

    if (err.config.skipAuthRefresh || err.config.isRetry) {
      throw err;
    }

    try {
      refreshPromise ??= refreshTokens().finally(() => {
        refreshPromise = null;
      });
      await refreshPromise;
    } catch {
      throw err;
    }

    return api.request({ ...err.config, isRetry: true });
  });

  return (): void => {
    api.interceptors.request.eject(requestInterceptorId);
    api.interceptors.response.eject(responseInterceptorId);
  };
}
