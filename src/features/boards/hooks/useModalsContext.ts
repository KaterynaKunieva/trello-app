import { useContext } from 'react';
import { ModalsContext } from '../components/ModalsProvider/ModalsProvider';
import { ModalsState } from './useBoardModals';

const useModalsContext = (): ModalsState => {
  const context = useContext(ModalsContext);
  if (!context) {
    throw new Error('useModalsContext must be used within a ModalsProvider');
  }
  return context;
};

export default useModalsContext;
