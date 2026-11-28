import React, { MouseEvent, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import classes from './card.module.scss';
import ICard from '../../types/ICard';
import { DeleteButton } from '../../../../common/components/icons';
import Editable from '../../../../common/components/UI/Editable/Editable';
import { UpdateCardDto } from '../../types/CardDtos';
import useEditForm from '../../../../common/hooks/useEditForm/useEditForm';
import { getPartialObjByPath } from '../../../../common/utils/objects';
import { VALIDATION_RULES } from '../../data/cardValidation';
import useBoardContext from '../../../boards/hooks/useBoardContext';
import useModalsContext from '../../../boards/hooks/useModalsContext';

interface Props {
  card: ICard;
}

function Card({ card }: Readonly<Props>): React.JSX.Element {
  const [isEditable, setIsEditable] = useState(false);
  const { board_id: boardId } = useParams<{ board_id: string }>();
  const navigate = useNavigate();
  const { updateCard } = useBoardContext();
  const { setCardIdToDelete, isCardDeleting: isDeleting } = useModalsContext();

  const handleUpdateTitle = (data: UpdateCardDto): Promise<void> =>
    updateCard({
      ...data,
      id: card.id,
      list_id: card.list_id,
    });

  const {
    values,
    errors,
    isLoading: isEditing,
    submit,
    onInputChange,
    discardChanges,
  } = useEditForm<UpdateCardDto>(
    { id: card.id, list_id: card.list_id, title: card.title },
    getPartialObjByPath(VALIDATION_RULES, 'title'),
    handleUpdateTitle
  );

  const onClickHandler = (e: MouseEvent<HTMLElement>): void => {
    e.stopPropagation();
    if (isEditable || isDeleting) {
      return;
    }
    if (boardId) {
      navigate(`/board/${boardId}/c/${card.id}`);
    }
  };

  const onClickDeleteHandler = (e: MouseEvent<HTMLElement>): void => {
    e.stopPropagation();
    setCardIdToDelete(card.id);
  };

  return (
    <div className={classes.card} onClick={onClickHandler}>
      <Editable
        name="title"
        value={values.title}
        onChange={onInputChange}
        handleSubmit={submit}
        error={errors?.title || ''}
        discardChanges={discardChanges}
        className={classes.title}
        isDisabled={isEditing || isDeleting}
        onEditableChange={setIsEditable}
      >
        <h3 className={classes.title}>{card.title}</h3>
      </Editable>
      <DeleteButton disabled={isDeleting || isEditing} onClick={onClickDeleteHandler} className={classes.deleteBtn} />
    </div>
  );
}

export default Card;
