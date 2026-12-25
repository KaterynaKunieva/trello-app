import React, { useMemo } from 'react';
import classes from './boardContent.module.scss';
import Button from '../../../../common/components/UI/Button/Button';
import Loader from '../../../../common/components/UI/Loader/Loader';
import { getCssBackground } from '../../../../common/utils/base64';
import useInlineEditForm from '../../../../common/hooks/useInlineEditForm/useInlineEditForm';
import { DEFAULT_VALUES, FormBoardData, VALIDATION_RULES } from '../../data/board.validation';
import { UpdateBoardDto } from '../../types/board.dto';
import useBoardContext from '../../hooks/useBoardContext';
import { useAppSelector } from '../../../../app/hooks';
import BoardHeader from '../BoardHeader/BoardHeader';
import BoardLists from '../BoardLists/BoardLists';
import useModalsContext from '../../hooks/useModalsContext';

function BoardContent(): React.JSX.Element {
  const { updateBoard, updateBoardUsers, isLoading, error, board: boardData } = useBoardContext();
  const currentUser = useAppSelector((state) => state.auth.user);

  const { isBoardDeleting, openCreateListModal, openDeleteBoardModal } = useModalsContext();

  const update = async (formValues: Partial<FormBoardData>): Promise<void> => {
    if (!boardData) {
      return;
    }
    const { background, ...notNested } = formValues;
    const data: UpdateBoardDto = {
      id: boardData.id,
      ...notNested,
    };
    if (background !== undefined) {
      data.custom = { background };
    }
    await updateBoard(data);
  };

  const editForm = useInlineEditForm<FormBoardData>(
    {
      title: boardData?.title ?? DEFAULT_VALUES.title,
      background: boardData?.custom.background ?? DEFAULT_VALUES.background,
    },
    VALIDATION_RULES,
    update
  );

  const backgroundValue = useMemo(
    (): string => getCssBackground(editForm.values.background || boardData?.custom.background || ''),
    [editForm.values.background, boardData?.custom.background]
  );

  const handleToggleBoardMember = async (isJoined: boolean): Promise<void> => {
    if (!currentUser) return;
    await updateBoardUsers(currentUser, isJoined);
  };

  if (!boardData) {
    return (
      <div className={classes.board}>
        {isLoading && <Loader text="Loading board..." />}
        {error && <p className={classes.message}>{error}. Please try to reload the page.</p>}
      </div>
    );
  }

  return (
    <div className={classes.board} style={{ background: backgroundValue }}>
      <BoardHeader
        title={boardData.title}
        users={boardData.custom?.users}
        currentUser={currentUser}
        onToggleJoin={handleToggleBoardMember}
        editForm={editForm}
        isDisabled={editForm.isLoading || isBoardDeleting}
        onDeleteClick={openDeleteBoardModal}
      />

      <BoardLists />

      <Button disabled={isBoardDeleting} className={classes.addButton} onClick={openCreateListModal}>
        Add a list
      </Button>
    </div>
  );
}

export default BoardContent;
