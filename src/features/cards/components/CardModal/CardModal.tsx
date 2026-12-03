import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import Modal from '../../../../common/components/UI/Modal/Modal';
import Editable from '../../../../common/components/UI/Editable/Editable';
import Input from '../../../../common/components/UI/Input/Input';
import Button from '../../../../common/components/UI/Button/Button';
import { useAppSelector } from '../../../../app/hooks';
import { selectCardById, selectLists } from '../../../boards/data/boardSlice';
import useBoardContext from '../../../boards/hooks/useBoardContext';
import useEditForm from '../../../../common/hooks/useEditForm/useEditForm';
import { VALIDATION_RULES } from '../../data/cardValidation';
import { UpdateCardDto } from '../../types/CardDtos';
import { parseMarkdown } from '../../../../common/utils/markdown';
import { buildToggleUserDto, getAvatarLabel, hasUser } from '../../../../common/utils/users';
import classes from './cardModal.module.scss';

function CardModal(): React.JSX.Element | null {
  const { board_id: boardId = '', card_id: cardId } = useParams<{ board_id: string; card_id: string }>();
  const navigate = useNavigate();
  const { board: boardData, updateCard, updateCardPosition, updateCardUsers } = useBoardContext();
  const card = useAppSelector((state) => selectCardById(state, cardId));
  const lists = useAppSelector(selectLists);
  const currentUser = useAppSelector((state) => state.auth.user);
  const [isUpdatingMembers, setIsUpdatingMembers] = useState(false);

  useEffect(() => {
    if (boardData && String(boardData.id) === boardId && !card) {
      toast.error('Card not found');
      navigate(`/board/${boardId}`, { replace: true });
    }
  }, [boardData, boardId, card, navigate]);

  const initialValues = useMemo(
    (): UpdateCardDto => ({
      id: card?.id ?? '',
      list_id: card?.list_id ?? '',
      title: card?.title ?? '',
      description: card?.description ?? '',
      custom: {
        deadline: card?.custom?.deadline ?? '',
      },
    }),
    [card]
  );

  const handleUpdateCard = async (data: UpdateCardDto): Promise<void> => {
    if (!card) return;
    await updateCard({
      ...data,
      id: card.id,
      list_id: card.list_id,
    });
  };

  const editForm = useEditForm<UpdateCardDto>(initialValues, VALIDATION_RULES, handleUpdateCard);

  if (!card) {
    return null;
  }

  const handleListChange = async (e: React.ChangeEvent<HTMLSelectElement>): Promise<void> => {
    const selectedValue = e.target.value;
    const targetList = lists.find((list) => String(list.id) === selectedValue);
    if (!targetList || targetList.id === card.list_id) return;
    await updateCardPosition(card, targetList.cards.length, targetList.id);
  };

  const cardUsers = card.users ?? [];
  const isJoined = hasUser(cardUsers, currentUser?.id);

  const handleToggleJoin = async (): Promise<void> => {
    if (!currentUser || isUpdatingMembers) return;
    const numericId = Number(currentUser.id);
    if (Number.isNaN(numericId)) return;

    setIsUpdatingMembers(true);
    try {
      await updateCardUsers(card.id, buildToggleUserDto(numericId, isJoined));
    } finally {
      setIsUpdatingMembers(false);
    }
  };

  const handleClose = (): void => {
    editForm.discardChanges();
    navigate(`/board/${boardId}`, { replace: true });
  };

  return (
    <Modal className={classes.modal} isOpen close={handleClose}>
      <div className={classes.content}>
        <Editable
          name="title"
          value={editForm.values.title ?? ''}
          onChange={editForm.onInputChange}
          handleSubmit={editForm.submit}
          error={editForm.errors?.title || ''}
          discardChanges={editForm.discardChanges}
          className={classes.title}
          isDisabled={editForm.isLoading}
        >
          <h2 className={classes.title}>{card.title}</h2>
        </Editable>
        <p className={classes.subtitle}>
          in list{' '}
          <select
            className={classes.listSelect}
            value={card.list_id}
            onChange={handleListChange}
            disabled={editForm.isLoading}
          >
            {lists.map((list) => (
              <option key={list.id} value={list.id}>
                {list.title}
              </option>
            ))}
          </select>
        </p>
        <div className={classes.section}>
          <p className={classes.sectionLabel}>Members</p>
          <div className={classes.membersRow}>
            <Button
              type="button"
              variant="secondary"
              className={classes.joinBtn}
              disabled={!currentUser || isUpdatingMembers}
              onClick={handleToggleJoin}
            >
              {isJoined ? 'Leave' : 'Join'}
            </Button>
            {cardUsers.length > 0 && (
              <div className={classes.avatars}>
                {cardUsers.map((userId) => {
                  const { label, title } = getAvatarLabel(userId, currentUser);
                  return (
                    <div key={String(userId)} className={classes.avatar} title={title}>
                      {label}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className={classes.section}>
          <p className={classes.sectionLabel}>Description</p>
          <Editable
            name="description"
            value={editForm.values.description ?? ''}
            onChange={editForm.onInputChange}
            handleSubmit={editForm.submit}
            error={editForm.errors?.description || ''}
            discardChanges={editForm.discardChanges}
            className={classes.description}
            isDisabled={editForm.isLoading}
            submitOnEnter={false}
          >
            <p className={classes.description}>
              {card.description ? parseMarkdown(card.description) : 'Add a description...'}
            </p>
          </Editable>
        </div>

        <Input
          text="Deadline"
          type="datetime-local"
          name="custom.deadline"
          value={editForm.values.custom?.deadline ?? ''}
          onChange={editForm.onInputChange}
          onBlur={editForm.submit}
          error={editForm.errors?.custom?.deadline}
          disabled={editForm.isLoading}
        />
      </div>
    </Modal>
  );
}

export default CardModal;
