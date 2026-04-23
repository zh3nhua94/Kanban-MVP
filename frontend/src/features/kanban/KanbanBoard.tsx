"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState, useSyncExternalStore } from "react";
import { addCard, deleteCard, moveCard, renameColumn } from "./board-state";
import { createSeedBoard } from "./seed";
import type { KanbanColumn } from "./types";
import styles from "./kanban.module.css";

const findColumnByCardId = (columns: KanbanColumn[], cardId: string) =>
  columns.find((column) => column.cardIds.includes(cardId));

type SortableCardProps = {
  cardId: string;
  title: string;
  details: string;
  onDelete: () => void;
};

type CardBodyProps = {
  title: string;
  details: string;
  onDelete: () => void;
  showDelete?: boolean;
};

type ColumnDropZoneProps = {
  columnId: string;
  children: React.ReactNode;
};

function SortableCard({ cardId, title, details, onDelete }: SortableCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: cardId });

  return (
    <article
      ref={setNodeRef}
      className={styles.card}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.75 : 1,
      }}
      {...attributes}
      {...listeners}
    >
      <CardBody title={title} details={details} onDelete={onDelete} />
    </article>
  );
}

function CardBody({ title, details, onDelete, showDelete = true }: CardBodyProps) {
  return (
    <>
      <header className={styles.cardHeader}>
        <h3>{title}</h3>
        {showDelete ? (
          <button
            type="button"
            className={styles.deleteButton}
            onClick={onDelete}
            aria-label={`Delete ${title}`}
          >
            Delete
          </button>
        ) : null}
      </header>
      <p>{details}</p>
    </>
  );
}

function ColumnDropZone({ columnId, children }: ColumnDropZoneProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnId,
  });

  return (
    <div
      ref={setNodeRef}
      id={columnId}
      className={styles.cardList}
      data-column-id={columnId}
      style={{ background: isOver ? "rgb(32 157 215 / 6%)" : "transparent" }}
    >
      {children}
    </div>
  );
}

const subscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export default function KanbanBoard() {
  const isClient = useIsClient();
  const [board, setBoard] = useState(createSeedBoard);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const activeCard = activeCardId ? board.cardsById[activeCardId] : undefined;

  const columnsById = useMemo(
    () =>
      Object.fromEntries(board.columns.map((column) => [column.id, column])) as Record<
        string,
        KanbanColumn
      >,
    [board.columns],
  );

  if (!isClient) {
    return null;
  }

  const handleRenameColumn = (columnId: string, nextName: string) => {
    setBoard((prev) => renameColumn(prev, columnId, nextName));
  };

  const handleAddCard = (columnId: string, formData: FormData) => {
    const title = String(formData.get("title") ?? "");
    const details = String(formData.get("details") ?? "");
    setBoard((prev) => addCard(prev, columnId, { title, details }));
  };

  const handleDeleteCard = (columnId: string, cardId: string) => {
    setBoard((prev) => deleteCard(prev, columnId, cardId));
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveCardId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveCardId(null);
    const activeId = String(event.active.id);
    if (!event.over) {
      return;
    }

    const overId = String(event.over.id);
    const fromColumn = findColumnByCardId(board.columns, activeId);
    if (!fromColumn) {
      return;
    }

    const overColumn = columnsById[overId] ?? findColumnByCardId(board.columns, overId);
    if (!overColumn || overColumn.id === fromColumn.id) {
      return;
    }

    setBoard((prev) =>
      moveCard(prev, {
        cardId: activeId,
        fromColumnId: fromColumn.id,
        toColumnId: overColumn.id,
        targetIndex: overColumn.cardIds.length,
      }),
    );
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Kanban MVP</h1>
        <p>Single board, clear priorities, fast execution.</p>
      </header>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <main className={styles.board} aria-label="Kanban board">
          {board.columns.map((column) => (
            <section className={styles.column} key={column.id} aria-label={`${column.name} column`}>
              <label className={styles.columnLabel}>
                Column name
                <input
                  className={styles.columnInput}
                  value={column.name}
                  onChange={(event) => handleRenameColumn(column.id, event.target.value)}
                  aria-label={`${column.name} name`}
                  data-testid={`column-name-${column.id}`}
                />
              </label>
              <SortableContext items={column.cardIds}>
                <ColumnDropZone columnId={column.id}>
                  {column.cardIds.map((cardId) => {
                    const card = board.cardsById[cardId];
                    if (!card) {
                      return null;
                    }

                    return (
                      <SortableCard
                        key={card.id}
                        cardId={card.id}
                        title={card.title}
                        details={card.details}
                        onDelete={() => handleDeleteCard(column.id, card.id)}
                      />
                    );
                  })}
                </ColumnDropZone>
              </SortableContext>
              <form
                className={styles.addCardForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  handleAddCard(column.id, new FormData(form));
                  form.reset();
                }}
              >
                <input
                  className={styles.formInput}
                  name="title"
                  placeholder="Card title"
                  aria-label={`Title for ${column.name}`}
                  data-testid={`title-input-${column.id}`}
                  required
                />
                <textarea
                  className={styles.formInput}
                  name="details"
                  placeholder="Card details"
                  rows={3}
                  aria-label={`Details for ${column.name}`}
                  data-testid={`details-input-${column.id}`}
                  required
                />
                <button type="submit" className={styles.addButton} data-testid={`add-card-${column.id}`}>
                  Add card
                </button>
              </form>
            </section>
          ))}
        </main>
        <DragOverlay>
          {activeCard ? (
            <article className={styles.card} style={{ cursor: "grabbing", boxShadow: "0 14px 28px rgb(3 33 71 / 20%)" }}>
              <CardBody
                title={activeCard.title}
                details={activeCard.details}
                onDelete={() => {}}
                showDelete={false}
              />
            </article>
          ) : null}
        </DragOverlay>
      </DndContext>
      <p className={styles.dragHint}>
        {activeCardId ? "Drop on a different column to move this card." : "Drag cards between columns."}
      </p>
    </div>
  );
}
