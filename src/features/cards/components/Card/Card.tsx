import React, { MouseEvent, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import classes from './card.module.scss';
import ICard from '../../types/card.types';
import { DeleteButton } from '../../../../common/components/icons';
import Editable from '../../../../common/components/UI/Editable/Editable';
import useInlineEditForm from '../../../../common/hooks/useInlineEditForm/useInlineEditForm';
import { CardTitleForm } from '../../data/card.validation';
import useBoardContext from '../../../boards/hooks/useBoardContext';
import useModalsContext from '../../../boards/hooks/useModalsContext';
import { TITLE_SCHEMA } from '../../../../common/validation/rules';

interface Props {
  card: ICard;
}

function Card({ card }: Readonly<Props>): React.JSX.Element {
  const [isEditable, setIsEditable] = useState(false);
  const { board_id: boardId } = useParams<{ board_id: string }>();
  const navigate = useNavigate();
  const { updateCard } = useBoardContext();
  const { setCardIdToDelete, isCardDeleting: isDeleting } = useModalsContext();

  const handleUpdateTitle = async (formValues: Partial<CardTitleForm>): Promise<void> => {
    await updateCard({
      id: card.id,
      list_id: card.list_id,
      ...formValues,
    });
  };

  const {
    isLoading: isEditing,
    getFieldProps,
    submit,
    discardChanges,
  } = useInlineEditForm<CardTitleForm>({ title: card.title }, TITLE_SCHEMA, handleUpdateTitle);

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
        {...getFieldProps('title')}
        discardChanges={discardChanges}
        onSave={(): Promise<boolean> => submit('title')}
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
