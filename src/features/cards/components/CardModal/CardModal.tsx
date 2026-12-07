import React, { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import Modal from '../../../../common/components/UI/Modal/Modal';
import Editable from '../../../../common/components/UI/Editable/Editable';
import Input from '../../../../common/components/UI/Input/Input';
import { useAppSelector } from '../../../../app/hooks';
import { selectCardById, selectLists } from '../../../boards/data/boardSlice';
import useBoardContext from '../../../boards/hooks/useBoardContext';
import useEditForm from '../../../../common/hooks/useEditForm/useEditForm';
import { VALIDATION_RULES } from '../../data/cardValidation';
import { UpdateCardDto } from '../../types/CardDtos';
import { parseMarkdown } from '../../../../common/utils/markdown';
import { dateTimeApiIntoInputValue } from '../../../../common/utils/datetime';
import { buildToggleUserDto, resolveUsersByIds } from '../../../../common/utils/users';
import MembersList from '../../../../common/components/UI/MembersList/MembersList';
import classes from './cardModal.module.scss';

function CardModal(): React.JSX.Element | null {
  const { board_id: boardId = '', card_id: cardId } = useParams<{ board_id: string; card_id: string }>();
  const navigate = useNavigate();
  const { board: boardData, updateCard, updateCardPosition, updateCardUsers } = useBoardContext();
  const card = useAppSelector((state) => selectCardById(state, cardId));
  const lists = useAppSelector(selectLists);
  const currentUser = useAppSelector((state) => state.auth.user);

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
        deadline: dateTimeApiIntoInputValue(card?.custom?.deadline),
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
  const knownUsers = [
    ...(boardData?.custom?.users ?? []),
    ...(boardData?.users ?? []),
    ...(currentUser ? [currentUser] : []),
  ];
  const cardMembers = resolveUsersByIds(cardUsers, knownUsers);

  const handleToggleCardMember = async (isJoined: boolean): Promise<void> => {
    if (!currentUser) return;
    const isBlankString = typeof currentUser.id === 'string' && currentUser.id.trim() === '';
    const numericId = Number(currentUser.id);
    if (isBlankString || Number.isNaN(numericId) || !Number.isFinite(numericId)) return;
    await updateCardUsers(card.id, buildToggleUserDto(numericId, isJoined));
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
          <MembersList users={cardMembers} currentUser={currentUser} onToggleJoin={handleToggleCardMember} />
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
            showSaveButton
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
