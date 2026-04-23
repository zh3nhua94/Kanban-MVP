import type { KanbanBoard, KanbanCard } from "./types";

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
};

const normalizeText = (text: string, fallback: string) => {
  const normalized = text.trim();
  return normalized.length > 0 ? normalized : fallback;
};

export const renameColumn = (
  board: KanbanBoard,
  columnId: string,
  nextName: string,
): KanbanBoard => {
  const safeName = normalizeText(nextName, "Untitled");
  return {
    ...board,
    columns: board.columns.map((column) =>
      column.id === columnId ? { ...column, name: safeName } : column,
    ),
  };
};

export const addCard = (
  board: KanbanBoard,
  columnId: string,
  payload: { title: string; details: string },
): KanbanBoard => {
  const id = createId();
  const card: KanbanCard = {
    id,
    title: normalizeText(payload.title, "Untitled task"),
    details: normalizeText(payload.details, "No details provided."),
  };

  return {
    ...board,
    cardsById: {
      ...board.cardsById,
      [id]: card,
    },
    columns: board.columns.map((column) =>
      column.id === columnId
        ? { ...column, cardIds: [...column.cardIds, id] }
        : column,
    ),
  };
};

export const deleteCard = (
  board: KanbanBoard,
  columnId: string,
  cardId: string,
): KanbanBoard => {
  const nextCardsById = { ...board.cardsById };
  delete nextCardsById[cardId];

  return {
    ...board,
    cardsById: nextCardsById,
    columns: board.columns.map((column) =>
      column.id === columnId
        ? {
            ...column,
            cardIds: column.cardIds.filter((id) => id !== cardId),
          }
        : column,
    ),
  };
};

export const moveCard = (
  board: KanbanBoard,
  params: {
    cardId: string;
    fromColumnId: string;
    toColumnId: string;
    targetIndex: number;
  },
): KanbanBoard => {
  if (params.fromColumnId === params.toColumnId) {
    return board;
  }

  const nextColumns = board.columns.map((column) => {
    if (column.id === params.fromColumnId) {
      return {
        ...column,
        cardIds: column.cardIds.filter((id) => id !== params.cardId),
      };
    }

    if (column.id === params.toColumnId) {
      const targetIds = [...column.cardIds];
      const boundedIndex = Math.max(
        0,
        Math.min(params.targetIndex, targetIds.length),
      );
      targetIds.splice(boundedIndex, 0, params.cardId);
      return {
        ...column,
        cardIds: targetIds,
      };
    }

    return column;
  });

  return {
    ...board,
    columns: nextColumns,
  };
};
