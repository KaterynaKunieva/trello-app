import React from 'react';
import Editable from '../../../../common/components/UI/Editable/Editable';
import { DeleteButton } from '../../../../common/components/icons';
import InputBackground from '../../../../common/components/UI/InputBackground/InputBackground';
import MembersList from '../../../../common/components/UI/MembersList/MembersList';
import { AvatarUser, IUser } from '../../../../common/interfaces/common';
import useInlineEditForm from '../../../../common/hooks/useInlineEditForm/useInlineEditForm';
import { FormBoardData } from '../../data/board.validation';
import classes from './boardHeader.module.scss';

interface Props {
  title: string;
  users?: AvatarUser[];
  currentUser: IUser | null;
  onToggleJoin: (isJoined: boolean) => Promise<void>;
  editForm: ReturnType<typeof useInlineEditForm<FormBoardData>>;
  isDisabled: boolean;
  onDeleteClick: () => void;
}

function BoardHeader({
  title,
  users,
  currentUser,
  onToggleJoin,
  editForm,
  isDisabled,
  onDeleteClick,
}: Readonly<Props>): React.JSX.Element {
  const { getFieldProps, setFieldValue, submit, discardChanges } = editForm;

  return (
    <div className={classes.header}>
      <Editable
        {...getFieldProps('title')}
        onSave={(): Promise<boolean> => submit('title')}
        discardChanges={discardChanges}
        className={`${classes.title} ${classes.label}`}
        isDisabled={isDisabled}
      >
        <h1 className={classes.title}>{title}</h1>
      </Editable>
      <MembersList
        users={users}
        currentUser={currentUser}
        onToggleJoin={onToggleJoin}
        isDisabled={isDisabled}
        className={classes.members}
      />
      <div className={classes.icons}>
        <DeleteButton disabled={isDisabled} onClick={onDeleteClick} className={classes.deleteBtn} />
        <InputBackground
          onSave={(): Promise<boolean> => submit('background')}
          {...getFieldProps('background')}
          discardChanges={discardChanges}
          setValue={(value: string): void => setFieldValue('background', value)}
        />
      </div>
    </div>
  );
}

export default BoardHeader;
