import React, { PropsWithChildren, createContext } from 'react';
import { Id } from '../../../../common/interfaces/common';
import { useBoard, UseBoardReturn } from '../../hooks/useBoard';

interface Props extends PropsWithChildren {
  boardId: Id;
}

export const BoardContext = createContext<UseBoardReturn | null>(null);

export function BoardProvider({ boardId, children }: Readonly<Props>): React.JSX.Element {
  const board = useBoard(boardId);

  return <BoardContext.Provider value={board}>{children}</BoardContext.Provider>;
}
