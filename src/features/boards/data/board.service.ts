import api from '../../../api/request';
import { CreateBoardDto, UpdateBoardDto } from '../types/board.dto';
import IBoard from '../types/board.types';
import { Id } from '../../../common/interfaces/common';

function normalizeBoardCustom(custom?: Partial<IBoard['custom']> | null): IBoard['custom'] {
  return {
    ...custom,
    background: typeof custom?.background === 'string' ? custom.background : '',
  };
}

export const boardService = {
  getAll: async (): Promise<{ boards: IBoard[] }> => {
    const data = await api.get<{ boards: IBoard[] }>('/board');
    return {
      ...data,
      boards: (data?.boards || []).map((board) => ({
        ...board,
        custom: normalizeBoardCustom(board.custom),
      })),
    };
  },
  getById: async (id: Id): Promise<IBoard> => {
    const data = await api.get<IBoard>(`/board/${id}`);
    return {
      ...data,
      custom: normalizeBoardCustom(data.custom),
    };
  },
  create: (data: CreateBoardDto): Promise<void> => api.post('/board', data),
  update: (id: Id, data: UpdateBoardDto): Promise<void> => api.put(`/board/${id}`, data),
  delete: (id: Id): Promise<void> => api.delete(`/board/${id}`),
};
