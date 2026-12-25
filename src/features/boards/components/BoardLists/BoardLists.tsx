import React, { useMemo } from 'react';
import IList from '../../../lists/types/list.types';
import ICard from '../../../cards/types/card.types';
import useDrag from '../../../dnd/useDrag';
import { DRAG_EL_TYPE, DRAG_ORIENTATION } from '../../../dnd/dnd.constants';
import Placeholder from '../../../../common/components/UI/Placeholder/Placeholder';
import List from '../../../lists/components/List/List';
import DndDebugOverlay, { DndConfig } from '../../../dnd/components/DndDebugOverlay/DndDebugOverlay';
import { IS_DEBUG } from '../../../../config/env';
import classes from './boardLists.module.scss';
import useBoardContext from '../../hooks/useBoardContext';

const EMPTY_LISTS: IList[] = [];

function BoardLists(): React.JSX.Element {
  const { board, updateListPosition, updateCardPosition } = useBoardContext();

  const lists = board?.lists ?? EMPTY_LISTS;

  const listDrag = useDrag<IList>(updateListPosition, DRAG_ORIENTATION.HORIZONTAL);
  const cardDrag = useDrag<ICard, IList>(updateCardPosition, DRAG_ORIENTATION.VERTICAL);

  const renderList = (list: IList, i?: number): React.JSX.Element => {
    const isLastItem = i !== undefined && i === lists.length - 1;
    const isLastPlaceholder = listDrag.placeholderIndex === lists.length;
    const isDraggingAllowed = lists.length > 1;
    const isCardDragAllowed = lists.length > 1 || list.cards.length > 1;

    return (
      <React.Fragment key={list.id}>
        {isDraggingAllowed && listDrag.placeholderIndex === i && (
          <Placeholder height={listDrag.draggingItemHeight} width={listDrag.draggingItemWidth} />
        )}

        <List
          list={list}
          registerList={(node: HTMLDivElement | null): void => {
            if (i !== undefined) {
              listDrag.registerItem(node, list);
              cardDrag.registerContainer(node, list);
            }
          }}
          registerDragging={(node: HTMLDivElement | null): void => listDrag.registerDraggingItem(node, list)}
          onDragCb={listDrag.onDragItem}
          isDraggingOver={listDrag.draggingOverIds.has(list.id)}
          isDraggingAllowed={isDraggingAllowed}
          isCardDragAllowed={isCardDragAllowed}
          cardUseDrag={cardDrag}
        />

        {isDraggingAllowed && isLastItem && isLastPlaceholder && (
          <Placeholder height={listDrag.draggingItemHeight} width={listDrag.draggingItemWidth} />
        )}
      </React.Fragment>
    );
  };

  const currentDndState = useMemo((): DndConfig | null => {
    if (listDrag.isDragging) {
      return {
        type: DRAG_EL_TYPE.LIST,
        placeholderPosition: listDrag.placeholderIndex,
        targetContainerId: listDrag.targetContainerId,
        overIds: listDrag.draggingOverIds,
      };
    }
    if (cardDrag.isDragging) {
      return {
        type: DRAG_EL_TYPE.CARD,
        placeholderPosition: cardDrag.placeholderIndex,
        targetContainerId: cardDrag.targetContainerId,
        overIds: cardDrag.draggingOverIds,
      };
    }
    return null;
  }, [listDrag, cardDrag]);

  return (
    <>
      <div className={classes.lists}>
        {lists.length > 0 ? lists.map(renderList) : <p className={classes.emptyMessage}>No lists yet</p>}
      </div>
      {IS_DEBUG && <DndDebugOverlay {...currentDndState} />}
    </>
  );
}

export default BoardLists;
