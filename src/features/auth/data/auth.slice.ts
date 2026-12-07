import { createSlice, createAsyncThunk, PayloadAction, isPending, isFulfilled, isRejected } from '@reduxjs/toolkit';
import { CredentialsDto, TokensDto, UserDto } from '../types/auth.dto';
import { authService } from './auth.service';
import tokenStorage from '../utils/tokenStorage';
import userStorage from '../utils/userStorage';
import { extractErrorMessage } from '../../../common/utils/errors';

interface AuthState {
  tokens: TokensDto | null;
  user: UserDto | null;
  isLoading: boolean;
}

const initialTokens = tokenStorage.get();

const initialState: AuthState = {
  tokens: initialTokens,
  user: initialTokens ? userStorage.get() : null,
  isLoading: false,
};

export const login = createAsyncThunk(
  'auth/login',
  async (data: CredentialsDto): Promise<{ user: UserDto; tokens: TokensDto }> => {
    const tokens = await authService.login(data);
    tokenStorage.store(tokens);
    const users = await authService.getUser(data.email);
    const user = users[0];
    if (user) {
      userStorage.store(user);
    }
    return {
      user,
      tokens,
    };
  }
);

export type RegisterResult = { autoLoginFailed: false } | { autoLoginFailed: true; message: string };

export const register = createAsyncThunk<RegisterResult, CredentialsDto>(
  'auth/register',
  async (data: CredentialsDto, { dispatch }) => {
    await authService.register(data);
    try {
      await dispatch(login(data)).unwrap();
      return { autoLoginFailed: false };
    } catch (err: unknown) {
      return {
        autoLoginFailed: true,
        message: `Account created, but auto-login failed: ${extractErrorMessage(err)}. Please log in.`,
      };
    }
  }
);

export const logoutThunk = createAsyncThunk('auth/logout', () => {
  tokenStorage.clear();
  userStorage.clear();
});

const isAuthAction = (action: PayloadAction): boolean => action.type.startsWith('auth/');
const isAuthPending = (action: PayloadAction): boolean => isAuthAction(action) && isPending(action);
const isAuthSettled = (action: PayloadAction): boolean =>
  isAuthAction(action) && (isFulfilled(action) || isRejected(action));

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    tokensRefreshed: (state, action: PayloadAction<TokensDto>) => {
      state.tokens = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.tokens = action.payload.tokens;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.tokens = null;
        state.user = null;
      })
      .addMatcher(isAuthPending, (state) => {
        state.isLoading = true;
      })
      .addMatcher(isAuthSettled, (state) => {
        state.isLoading = false;
      });
  },
});

export const { tokensRefreshed } = authSlice.actions;
export default authSlice.reducer;
