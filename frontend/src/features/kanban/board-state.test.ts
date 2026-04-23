import { describe, expect, it } from "vitest";
import { addCard, deleteCard, moveCard, renameColumn } from "./board-state";
import { createSeedBoard } from "./seed";

describe("board-state", () => {
  it("renames a column", () => {
    const board = createSeedBoard();
    const updated = renameColumn(board, "col-1", "Ideas");
    expect(updated.columns[0]?.name).toBe("Ideas");
  });

  it("adds and deletes card in a column", () => {
    const board = createSeedBoard();
    const added = addCard(board, "col-2", {
      title: "New task",
      details: "Work details",
    });
    const newCardId = added.columns.find((column) => column.id === "col-2")?.cardIds.at(-1);
    expect(newCardId).toBeTruthy();
    expect(newCardId ? added.cardsById[newCardId].title : "").toBe("New task");

    const removed = deleteCard(added, "col-2", String(newCardId));
    expect(removed.columns.find((column) => column.id === "col-2")?.cardIds).not.toContain(newCardId);
    expect(removed.cardsById[String(newCardId)]).toBeUndefined();
  });

  it("moves card between columns", () => {
    const board = createSeedBoard();
    const updated = moveCard(board, {
      cardId: "card-1",
      fromColumnId: "col-1",
      toColumnId: "col-3",
      targetIndex: 1,
    });

    expect(updated.columns.find((column) => column.id === "col-1")?.cardIds).not.toContain("card-1");
    expect(updated.columns.find((column) => column.id === "col-3")?.cardIds).toContain("card-1");
  });
});
