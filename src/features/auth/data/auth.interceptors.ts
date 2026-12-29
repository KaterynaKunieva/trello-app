import api from '../../../api/request';
import { GeneralApiError } from '../../../api/GeneralApiError';
import type { AppDispatch } from '../../../app/store';
import { TokensDto } from '../types/auth.dto';
import { tokenStorage } from './auth.storage';
import { authService } from './auth.service';
import { logoutThunk, tokensRefreshed } from './auth.slice';

export function setupAuthInterceptors(dispatch: AppDispatch): void {
  let refreshPromise: Promise<TokensDto> | null = null; // singleton to control duplicate requests

  const refreshTokens = async (): Promise<TokensDto> => {
    const currentRefreshToken = tokenStorage.get()?.refreshToken;
    if (!currentRefreshToken) {
      dispatch(logoutThunk());
      throw new Error('No refresh token available');
    }

    try {
      const newTokens = await authService.refresh({ refreshToken: currentRefreshToken });
      // tokens must be the same, if user didn't logged out or changed account
      if (tokenStorage.get()?.refreshToken === currentRefreshToken) {
        tokenStorage.store(newTokens);
        dispatch(tokensRefreshed(newTokens));
        return newTokens;
      }
      throw new Error('User state changed');
    } catch (refreshErr: unknown) {
      // if account state is the same - logout
      if (tokenStorage.get()?.refreshToken === currentRefreshToken) {
        dispatch(logoutThunk());
      }
      throw refreshErr; // cancel retry
    }
  };

  api.interceptors.request.use((request) => {
    const authToken = tokenStorage.get()?.token;
    if (authToken && !request.skipAuthRefresh) {
      request.headers.set('Authorization', `Bearer ${authToken}`);
    }
    return request;
  });

  api.interceptors.response.use(undefined, async (err: unknown): Promise<unknown> => {
    if (!(err instanceof GeneralApiError) || err.status !== 401 || !err.config) {
      throw err;
    }

    if (err.config.skipAuthRefresh || err.config.isRetry) {
      throw err;
    }

    try {
      // refresh only if not refreshed yet
      const actualToken = tokenStorage.get()?.token;
      if (!actualToken) throw err;
      const tokenInRequest = err.config.headers.get('Authorization')?.toString().replace('Bearer ', '');
      if (actualToken === tokenInRequest) {
        refreshPromise ??= refreshTokens().finally(() => {
          refreshPromise = null;
        });
        await refreshPromise;
      }
    } catch {
      throw err;
    }

    return api.request({ ...err.config, isRetry: true }); // request again with isRetry marker
  });
}
