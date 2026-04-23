import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import KanbanBoard from "./KanbanBoard";

describe("KanbanBoard", () => {
  it("renders five columns from seed", async () => {
    render(<KanbanBoard />);
    const labels = await screen.findAllByText("Column name");
    expect(labels).toHaveLength(5);
  });

  it("renames a column", async () => {
    render(<KanbanBoard />);
    const input = await screen.findByLabelText("Backlog name");
    fireEvent.change(input, { target: { value: "Ideas" } });
    expect(screen.getByDisplayValue("Ideas")).toBeTruthy();
  });

  it("adds and deletes a card", async () => {
    render(<KanbanBoard />);

    const titleInput = await screen.findByLabelText("Title for Backlog");
    const detailsInput = await screen.findByLabelText("Details for Backlog");
    fireEvent.change(titleInput, { target: { value: "Test card" } });
    fireEvent.change(detailsInput, { target: { value: "Test details" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Add card" })[0]);

    expect(screen.getByText("Test card")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Delete Test card" }));
    expect(screen.queryByText("Test card")).toBeNull();
  });
});
