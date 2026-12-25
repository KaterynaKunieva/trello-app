import { Id } from '../../../common/interfaces/common';
import IBoard from './board.types';

type CreateBoardDto = Omit<IBoard, 'id' | 'lists' | 'created_at' | 'users'>;

type UpdateBoardDto = Omit<Partial<CreateBoardDto>, 'custom'> & {
  id: Id;
  custom?: Partial<IBoard['custom']>;
};

export { CreateBoardDto, UpdateBoardDto };
