import React from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { BoardProvider } from '../../features/boards/components/BoardProvider/BoardProvider';
import BoardContent from '../../features/boards/components/BoardContent/BoardContent';
import ModalsProvider from '../../features/boards/components/ModalsProvider/ModalsProvider';

function Board(): React.JSX.Element {
  const { board_id: boardId = '' } = useParams<{ board_id: string }>();

  return (
    <BoardProvider boardId={boardId}>
      <ModalsProvider>
        <BoardContent />
      </ModalsProvider>
      <Outlet />
    </BoardProvider>
  );
}

export default Board;
