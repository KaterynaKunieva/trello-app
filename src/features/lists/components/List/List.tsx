import React from 'react';
import classes from './list.module.scss';
import IList from '../../types/list.types';
import Card from '../../../cards/components/Card/Card';
import Button from '../../../../common/components/UI/Button/Button';
import { DeleteButton } from '../../../../common/components/icons';
import ICard from '../../../cards/types/card.types';
import { UpdateListTitleForm } from '../../types/list.dto';
import Editable from '../../../../common/components/UI/Editable/Editable';
import Draggable from '../../../dnd/components/Draggable/Draggable';
import { Coordinates, UseDragReturn } from '../../../dnd/dnd.types';
import Placeholder from '../../../../common/components/UI/Placeholder/Placeholder';
import useInlineEditForm from '../../../../common/hooks/useInlineEditForm/useInlineEditForm';
import useBoardContext from '../../../boards/hooks/useBoardContext';
import useModalsContext from '../../../boards/hooks/useModalsContext';
import { TITLE_SCHEMA } from '../../../../common/validation/rules';

interface Props {
  list: IList;
  isDraggingAllowed: boolean;
  isCardDragAllowed?: boolean;
  registerList: (node: HTMLDivElement | null) => void;
  registerDragging: (node: HTMLDivElement | null) => void;
  onDragCb: (coord: Coordinates) => void;
  isDraggingOver?: boolean;
  cardUseDrag: UseDragReturn<ICard, IList>;
}

function List({
  list,
  isDraggingAllowed = false,
  isCardDragAllowed = true,
  registerList,
  registerDragging,
  onDragCb,
  isDraggingOver = false,
  cardUseDrag,
}: Readonly<Props>): React.JSX.Element {
  const isCardDraggingOver = cardUseDrag.isDragging && cardUseDrag.targetContainerId === list.id;
  const { updateList } = useBoardContext();
  const { setListIdToDelete, isBoardDeleting, isListDeleting, openCreateCardModal } = useModalsContext();
  const isDeleting = isListDeleting || isBoardDeleting;

  const {
    isLoading: isEditing,
    submit,
    discardChanges,
    getFieldProps,
  } = useInlineEditForm<UpdateListTitleForm>({ title: list.title }, TITLE_SCHEMA, async (data): Promise<void> =>
    updateList(list.id, data)
  );

  const renderCard = (card: ICard, i?: number): React.JSX.Element => {
    const isLastItem = i !== undefined && i === list.cards.length - 1;
    const isLastPlaceholder = cardUseDrag.placeholderIndex === list.cards.length;

    const cardJSX = <Card key={card.id} card={card} />;

    return (
      <React.Fragment key={card.id}>
        {isCardDraggingOver && cardUseDrag.placeholderIndex === card.position && (
          <Placeholder width={cardUseDrag.draggingItemWidth} height={cardUseDrag.draggingItemHeight} />
        )}

        {isCardDragAllowed ? (
          <Draggable
            ref={(node): void => {
              if (node) {
                cardUseDrag.registerItem(node, card, list.id);
              }
            }}
            className={cardUseDrag.draggingOverIds.has(card.id) ? classes.isDraggingOver : ''}
            transferPayload={{ type: 'CARD', id: card.id, listId: list.id }}
            onDragCb={cardUseDrag.onDragItem}
            registerDragging={(node: HTMLDivElement | null): void => cardUseDrag.registerDraggingItem(node, card)}
          >
            {cardJSX}
          </Draggable>
        ) : (
          <div className={cardUseDrag.draggingOverIds.has(card.id) ? classes.isDraggingOver : ''}>{cardJSX}</div>
        )}

        {isCardDraggingOver && isLastItem && isLastPlaceholder && (
          <Placeholder width={cardUseDrag.draggingItemWidth} height={cardUseDrag.draggingItemHeight} />
        )}
      </React.Fragment>
    );
  };

  const renderCardsContent = (): React.ReactNode => {
    if (list.cards.length > 0) {
      return list.cards.map(renderCard);
    }
    if (isCardDraggingOver) {
      return <Placeholder width={cardUseDrag.draggingItemWidth} height={cardUseDrag.draggingItemHeight} />;
    }
    return <p className={classes.emptyMessage}>No cards yet</p>;
  };

  const listJSX = (
    <>
      <div className={classes.container}>
        <Editable
          {...getFieldProps('title')}
          onSave={(): Promise<boolean> => submit('title')}
          discardChanges={discardChanges}
          className={classes.title}
          isDisabled={isEditing || isDeleting}
        >
          <h2 className={classes.title}>{list.title}</h2>
        </Editable>
        <DeleteButton
          disabled={isDeleting || isEditing}
          onClick={(): void => setListIdToDelete(list.id)}
          className={classes.deleteBtn}
        />
      </div>

      <div className={classes.cards}>{renderCardsContent()}</div>
      <Button disabled={isDeleting} className={classes.addButton} onClick={(): void => openCreateCardModal(list.id)}>
        Add a card
      </Button>
    </>
  );

  return (
    <div className={`${classes.column}`}>
      {isDraggingAllowed ? (
        <Draggable
          ref={registerList}
          containerClassname={classes.draggableContainer}
          className={`${classes.list} ${isDraggingOver ? classes.isDraggingOver : ''}`}
          transferPayload={{ type: 'LIST', id: list.id }}
          onDragCb={onDragCb}
          registerDragging={registerDragging}
        >
          {listJSX}
        </Draggable>
      ) : (
        <div ref={registerList} className={`${classes.list} ${isDraggingOver ? classes.isDraggingOver : ''}`}>
          {listJSX}
        </div>
      )}
    </div>
  );
}

export default List;
