import React, { useMemo } from 'react';
import classes from './boardContent.module.scss';
import Button from '../../../../common/components/UI/Button/Button';
import Loader from '../../../../common/components/UI/Loader/Loader';
import { getCssBackground } from '../../../../common/utils/base64';
import useEditForm from '../../../../common/hooks/useEditForm/useEditForm';
import { DEFAULT_VALUES, VALIDATION_RULES } from '../../data/boardValidation';
import { UpdateBoardDto } from '../../types/BoardDtos';
import useBoardContext from '../../hooks/useBoardContext';
import { useAppSelector } from '../../../../app/hooks';
import BoardHeader from '../BoardHeader/BoardHeader';
import BoardLists from '../BoardLists/BoardLists';
import useModalsContext from '../../hooks/useModalsContext';

function BoardContent(): React.JSX.Element {
  const { updateBoard, updateBoardUsers, isLoading, error, board: boardData } = useBoardContext();
  const currentUser = useAppSelector((state) => state.auth.user);

  const { isBoardDeleting, openCreateListModal, openDeleteBoardModal } = useModalsContext();

  const editForm = useEditForm<UpdateBoardDto>(boardData ?? DEFAULT_VALUES, VALIDATION_RULES, updateBoard);

  const backgroundValue = useMemo(
    (): string => getCssBackground(editForm.values.custom?.background || boardData?.custom.background || ''),
    [editForm.values.custom?.background, boardData?.custom.background]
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
        formTitleValue={editForm.values.title ?? ''}
        backgroundValue={editForm.values?.custom?.background ?? ''}
        titleError={editForm.errors?.title}
        isDisabled={editForm.isLoading || isBoardDeleting}
        onInputChange={editForm.onInputChange}
        onSubmit={editForm.submit}
        onDiscardChanges={editForm.discardChanges}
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
