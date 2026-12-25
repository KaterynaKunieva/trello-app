import { configureStore } from '@reduxjs/toolkit';
import boardSlice from '../features/boards/data/board.slice';
import boardsSlice from '../features/boards/data/boards.slice';
import authSlice from '../features/auth/data/auth.slice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    boards: boardsSlice,
    board: boardSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
