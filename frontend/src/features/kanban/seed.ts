import type { KanbanBoard } from "./types";

export const createSeedBoard = (): KanbanBoard => ({
  id: "board-main",
  title: "Product Launch Board",
  columns: [
    { id: "col-1", name: "Backlog", cardIds: ["card-1", "card-2"] },
    { id: "col-2", name: "Ready", cardIds: ["card-3"] },
    { id: "col-3", name: "In Progress", cardIds: ["card-4"] },
    { id: "col-4", name: "Review", cardIds: ["card-5"] },
    { id: "col-5", name: "Done", cardIds: ["card-6"] },
  ],
  cardsById: {
    "card-1": {
      id: "card-1",
      title: "Draft launch messaging",
      details: "Prepare concise product messaging and landing page copy.",
    },
    "card-2": {
      id: "card-2",
      title: "Create teaser visual",
      details: "Design a social media teaser that follows brand guidelines.",
    },
    "card-3": {
      id: "card-3",
      title: "Schedule stakeholder review",
      details: "Book a 30-minute review for launch scope and timeline.",
    },
    "card-4": {
      id: "card-4",
      title: "Implement onboarding flow",
      details: "Finish welcome steps and loading states in the app.",
    },
    "card-5": {
      id: "card-5",
      title: "QA smoke pass",
      details: "Run a quick regression pass on key user journeys.",
    },
    "card-6": {
      id: "card-6",
      title: "Publish release notes",
      details: "Post release summary and noteworthy changes for customers.",
    },
  },
});
