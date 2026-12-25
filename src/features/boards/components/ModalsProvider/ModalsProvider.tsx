import React, { createContext, PropsWithChildren } from 'react';
import { ModalsState, useBoardModals } from '../../hooks/useBoardModals';
import Modal from '../../../../common/components/UI/Modal/Modal';
import CreateList from '../../../lists/components/CreateList/CreateList';
import CardForm from '../../../cards/components/CardForm/CardForm';
import ConfirmationModal from '../../../../common/components/UI/ConfirmationModal/ConfirmationModal';

export const ModalsContext = createContext<ModalsState | null>(null);

function ModalsProvider({ children }: Readonly<PropsWithChildren>): React.JSX.Element {
  const modals = useBoardModals();

  return (
    <>
      <ModalsContext.Provider value={modals.state}>{children}</ModalsContext.Provider>
      <Modal isOpen={modals.modalProps.isCreateListOpen} close={modals.modalProps.onCloseCreateList}>
        <CreateList onSubmit={modals.modalProps.onCreateList} onSuccess={modals.modalProps.onCloseCreateList} />
      </Modal>

      <Modal isOpen={modals.modalProps.isCreateCardOpen} close={modals.modalProps.onCloseCreateCard}>
        <CardForm onSubmit={modals.modalProps.onCreateCard} onSuccess={modals.modalProps.onCloseCreateCard} />
      </Modal>

      <ConfirmationModal
        title="Are you sure you want to delete this board?"
        isOpen={modals.modalProps.isDeleteBoardOpen}
        close={modals.modalProps.onCloseDeleteBoard}
        confirmCallback={modals.modalProps.onConfirmDeleteBoard}
        isLoading={modals.modalProps.isDeleteBoardLoading}
        disabled={modals.modalProps.isDeleteBoardLoading}
      />

      <ConfirmationModal
        title="Are you sure you want to delete this list?"
        isOpen={modals.modalProps.isDeleteListOpen}
        close={modals.modalProps.onCloseDeleteList}
        confirmCallback={modals.modalProps.onConfirmDeleteList}
        isLoading={modals.modalProps.isDeleteListLoading}
        disabled={modals.modalProps.isDeleteListLoading}
      />

      <ConfirmationModal
        title="Are you sure you want to delete this card?"
        isOpen={modals.modalProps.isDeleteCardOpen}
        close={modals.modalProps.onCloseDeleteCard}
        confirmCallback={modals.modalProps.onConfirmDeleteCard}
        isLoading={modals.modalProps.isDeleteCardLoading}
        disabled={modals.modalProps.isDeleteCardLoading}
      />
    </>
  );
}

export default ModalsProvider;
