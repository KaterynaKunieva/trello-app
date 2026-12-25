import { useCallback, useMemo, useState } from 'react';
import { Id } from '../../../common/interfaces/common';
import { CreateListDto } from '../../lists/types/list.dto';
import { CreateCardInput } from '../../cards/types/card.dto';
import useBoardContext from './useBoardContext';
import { CardFormValues } from '../../cards/data/card.validation';

export type ModalsState = {
  openCreateListModal: () => void;
  openCreateCardModal: (listId: Id) => void;
  openDeleteBoardModal: () => void;
  setListIdToDelete: (id: Id) => void;
  setCardIdToDelete: (id: Id) => void;
  isBoardDeleting: boolean;
  isListDeleting: boolean;
  isCardDeleting: boolean;
};

export interface UseBoardModalsReturn {
  state: ModalsState;
  modalProps: {
    isCreateListOpen: boolean;
    onCloseCreateList: () => void;
    onCreateList: (data: CreateListDto) => Promise<void>;

    isCreateCardOpen: boolean;
    onCloseCreateCard: () => void;
    onCreateCard: (data: CardFormValues) => Promise<void>;

    isDeleteBoardOpen: boolean;
    onCloseDeleteBoard: () => void;
    onConfirmDeleteBoard: () => Promise<void>;
    isDeleteBoardLoading: boolean;

    isDeleteListOpen: boolean;
    onCloseDeleteList: () => void;
    onConfirmDeleteList: () => Promise<void>;
    isDeleteListLoading: boolean;

    isDeleteCardOpen: boolean;
    onCloseDeleteCard: () => void;
    onConfirmDeleteCard: () => Promise<void>;
    isDeleteCardLoading: boolean;
  };
}

export function useBoardModals(): UseBoardModalsReturn {
  const { createList, deleteBoard, deleteList, createCard, deleteCard } = useBoardContext();
  const [isCreateListModalOpen, setIsCreateListModalOpen] = useState(false);
  const [newCardListId, setNewCardListId] = useState<Id | null>(null);

  const [isDeleteBoardModalOpen, setIsDeleteBoardModalOpen] = useState(false);
  const [listIdToDelete, setListIdToDelete] = useState<Id>(Number.NaN);
  const [cardIdToDelete, setCardIdToDelete] = useState<Id>(Number.NaN);

  const [isBoardDeleting, setIsBoardDeleting] = useState(false);
  const [isListDeleting, setIsListDeleting] = useState(false);
  const [isCardDeleting, setIsCardDeleting] = useState(false);

  const handleDeleteBoard = async (): Promise<void> => {
    setIsBoardDeleting(true);
    try {
      await deleteBoard();
    } finally {
      setIsBoardDeleting(false);
    }
  };

  const handleDeleteList = async (): Promise<void> => {
    setIsListDeleting(true);
    try {
      await deleteList(listIdToDelete);
    } finally {
      setIsListDeleting(false);
    }
  };

  const handleDeleteCard = async (): Promise<void> => {
    setIsCardDeleting(true);
    try {
      await deleteCard(cardIdToDelete);
    } finally {
      setIsCardDeleting(false);
    }
  };

  const handleCreateList = async (data: CreateListDto): Promise<void> => {
    await createList(data);
  };

  const handleCreateCard = async (formValues: CardFormValues): Promise<void> => {
    if (newCardListId === null) return;
    const { deadline, ...notNested } = formValues;
    const data: CreateCardInput = {
      ...notNested,
      list_id: newCardListId,
    };
    if (deadline !== undefined) {
      data.custom = {
        deadline,
      };
    }
    await createCard(data);
  };

  const openCreateListModal = useCallback((): void => setIsCreateListModalOpen(true), []);
  const openCreateCardModal = useCallback((listId: Id): void => setNewCardListId(listId), []);
  const openDeleteBoardModal = useCallback((): void => setIsDeleteBoardModalOpen(true), []);

  const state = useMemo(
    () => ({
      openCreateListModal,
      openCreateCardModal,
      openDeleteBoardModal,
      setListIdToDelete,
      setCardIdToDelete,
      isBoardDeleting,
      isListDeleting,
      isCardDeleting,
    }),
    [
      openCreateListModal,
      openCreateCardModal,
      openDeleteBoardModal,
      setListIdToDelete,
      setCardIdToDelete,
      isBoardDeleting,
      isListDeleting,
      isCardDeleting,
    ]
  );

  return {
    state,
    modalProps: {
      isCreateListOpen: isCreateListModalOpen,
      onCloseCreateList: (): void => setIsCreateListModalOpen(false),
      onCreateList: handleCreateList,
      isCreateCardOpen: newCardListId !== null,
      onCloseCreateCard: (): void => setNewCardListId(null),
      onCreateCard: handleCreateCard,
      isDeleteBoardOpen: isDeleteBoardModalOpen,
      onCloseDeleteBoard: (): void => setIsDeleteBoardModalOpen(false),
      onConfirmDeleteBoard: handleDeleteBoard,
      isDeleteBoardLoading: isBoardDeleting,
      isDeleteListOpen: !Number.isNaN(listIdToDelete),
      onCloseDeleteList: (): void => setListIdToDelete(Number.NaN),
      onConfirmDeleteList: handleDeleteList,
      isDeleteListLoading: isListDeleting,
      isDeleteCardOpen: !Number.isNaN(cardIdToDelete),
      onCloseDeleteCard: (): void => setCardIdToDelete(Number.NaN),
      onConfirmDeleteCard: handleDeleteCard,
      isDeleteCardLoading: isCardDeleting,
    },
  };
}
