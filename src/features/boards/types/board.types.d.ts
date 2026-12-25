import { AvatarUser, Id } from '../../../common/interfaces/common';
import IList from '../../lists/types/list.types';

interface IBoard {
  id: Id;
  title: string;
  custom: {
    background: string;
    users?: AvatarUser[];
  };
  lists: IList[];
  users?: AvatarUser[];
  created_at?: Date;
}

export default IBoard;
