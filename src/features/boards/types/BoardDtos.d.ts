import { Id } from '../../../common/interfaces/common';
import IBoard from './IBoard';

type CreateBoardDto = Omit<IBoard, 'id' | 'lists' | 'created_at' | 'users'>; // todo: Pick?

type UpdateBoardDto = Omit<Partial<CreateBoardDto>, 'custom'> & {
  id: Id;
  custom?: Partial<IBoard['custom']>;
};

export { CreateBoardDto, UpdateBoardDto };
