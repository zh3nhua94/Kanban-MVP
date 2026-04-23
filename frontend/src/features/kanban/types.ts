export type KanbanCard = {
  id: string;
  title: string;
  details: string;
};

export type KanbanColumn = {
  id: string;
  name: string;
  cardIds: string[];
};

export type KanbanBoard = {
  id: string;
  title: string;
  columns: KanbanColumn[];
  cardsById: Record<string, KanbanCard>;
};
