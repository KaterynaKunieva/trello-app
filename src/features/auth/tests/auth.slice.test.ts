import { configureStore } from '@reduxjs/toolkit';
import authReducer, { register } from '../data/auth.slice';
import { authService } from '../data/auth.service';
import { CredentialsDto, TokensDto, UserDto } from '../types/auth.dto';

jest.mock('nprogress', () => ({
  configure: jest.fn(),
  start: jest.fn(),
  done: jest.fn(),
}));

const CREDENTIALS: CredentialsDto = {
  email: 'jane@example.com',
  password: 'Password1',
};

const TOKENS: TokensDto = {
  token: 'access-token',
  refreshToken: 'refresh-token',
};

const USER: UserDto = {
  id: 7,
  username: 'jane@example.com',
};

describe('auth.slice register thunk', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('registers and auto-logs in successfully', async () => {
    jest.spyOn(authService, 'register').mockResolvedValue({ id: 7 });
    jest.spyOn(authService, 'login').mockResolvedValue(TOKENS);
    jest.spyOn(authService, 'getUser').mockResolvedValue([USER]);

    const store = configureStore({ reducer: { auth: authReducer } });
    const result = await store.dispatch(register(CREDENTIALS)).unwrap();

    expect(result).toEqual({ autoLoginFailed: false });
    expect(store.getState().auth.tokens).toEqual(TOKENS);
    expect(store.getState().auth.user).toEqual(USER);
  });

  it('rejects when registration itself fails', async () => {
    jest.spyOn(authService, 'register').mockRejectedValue(new Error('Network error'));
    const loginSpy = jest.spyOn(authService, 'login');

    const store = configureStore({ reducer: { auth: authReducer } });
    await expect(store.dispatch(register(CREDENTIALS)).unwrap()).rejects.toMatchObject({ message: 'Network error' });
    expect(loginSpy).not.toHaveBeenCalled();
  });

  it('returns autoLoginFailed when account is created but auto-login fails', async () => {
    jest.spyOn(authService, 'register').mockResolvedValue({ id: 7 });
    jest.spyOn(authService, 'login').mockRejectedValue(new Error('Login timeout'));

    const store = configureStore({ reducer: { auth: authReducer } });
    const result = await store.dispatch(register(CREDENTIALS)).unwrap();

    expect(result).toEqual({
      autoLoginFailed: true,
      message: expect.stringContaining('Account created, but auto-login failed'),
    });
    expect(store.getState().auth.tokens).toBeNull();
    expect(store.getState().auth.user).toBeNull();
  });
});
