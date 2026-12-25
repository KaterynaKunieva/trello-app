import { act, renderHook } from '@testing-library/react';
import useDrag from '../useDrag';
import { DRAG_ORIENTATION } from '../dnd.constants';
import { DragItem, Rect } from '../dnd.types';
import { createRect } from './mock';

function toDomRect(rect: Rect): DOMRect {
  return {
    ...rect,
    x: rect.left,
    y: rect.top,
    toJSON: (): Rect => rect,
  };
}

function createMockElement(initialRect: Rect): {
  el: HTMLDivElement;
  setRect: (next: Rect) => void;
} {
  let currentRect = toDomRect(initialRect);
  const el = document.createElement('div');
  el.getBoundingClientRect = (): DOMRect => currentRect;

  return {
    el,
    setRect: (next: Rect): void => {
      currentRect = toDomRect(next);
    },
  };
}

describe('useDrag', () => {
  it('refreshes cached DOM rects on drag start so coordinates stay accurate after scrolling', () => {
    const onDrop = jest.fn();
    const { result } = renderHook(() => useDrag<DragItem, DragItem>(onDrop, DRAG_ORIENTATION.VERTICAL));

    const list = { id: 'list-1', position: 0 };
    const card0 = { id: 'card-0', position: 0 };
    const card1 = { id: 'card-1', position: 1 };

    const listMock = createMockElement(createRect(50, 100, 300, 400));
    const card0Mock = createMockElement(createRect(50, 300, 300, 100));
    const card1Mock = createMockElement(createRect(50, 410, 300, 100));
    const draggingMock = createMockElement(createRect(50, 100, 300, 100));

    act(() => {
      result.current.registerContainer(listMock.el, list);
      result.current.registerItem(card0Mock.el, card0, list.id);
      result.current.registerItem(card1Mock.el, card1, list.id);
    });

    // Simulate vertical scroll inside the list (-200px) without re-registering DOM nodes
    card0Mock.setRect(createRect(50, 100, 300, 100));
    card1Mock.setRect(createRect(50, 210, 300, 100));

    act(() => {
      result.current.registerDraggingItem(draggingMock.el, card0);
    });

    act(() => {
      result.current.onDragItem({ x: 50, y: 270 });
    });

    expect(result.current.targetContainerId).toBe(list.id);
    expect(result.current.placeholderIndex).toBe(2);
  });
});
