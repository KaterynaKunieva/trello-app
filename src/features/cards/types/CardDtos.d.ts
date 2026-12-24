import { ReorderAction } from '../../dnd/utils/reorder';
import { Id, UpdateUsersDto } from '../../../common/interfaces/common';
import ICard from './ICard';

type CreateCardInput = Partial<ICard> & {
  title: string;
  list_id: Id;
};

type CreateCardDto = CreateCardInput & {
  position: number;
};

type UpdateCardDto = Partial<ICard> & { id: Id; list_id: Id }; // todo: check if list_id is neccessary

type ReorderCardAction = ReorderAction<ICard>;

type UpdateCardPositionDto = Pick<ICard, 'id' | 'position' | 'list_id'>;

export { CreateCardDto, ReorderCardAction, UpdateCardDto, UpdateCardPositionDto, UpdateUsersDto, CreateCardInput };
