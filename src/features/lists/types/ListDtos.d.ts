import { ReorderAction } from '../../dnd/utils/reorder';
import IList from './IList';

type CreateListDto = Partial<IList> & {
  title: string;
  position: number;
};

type UpdateListDto = Partial<IList>;

type UpdateListTitleForm = Pick<IList, 'title'>;

type ReorderListAction = ReorderAction<IList>;

export { CreateListDto, UpdateListDto, ReorderListAction, UpdateListTitleForm };
