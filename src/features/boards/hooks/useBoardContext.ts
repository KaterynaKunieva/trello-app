import { useContext } from 'react';
import { UseBoardReturn } from './useBoard';
import { BoardContext } from '../components/BoardProvider/BoardProvider';

const useBoardContext = (): UseBoardReturn => {
  const context = useContext(BoardContext);
  if (!context) {
    throw new Error('useBoardContext must be used within a BoardProvider');
  }
  return context;
};

export default useBoardContext;
