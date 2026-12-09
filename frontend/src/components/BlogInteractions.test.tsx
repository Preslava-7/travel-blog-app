import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import BlogInteractions from "./BlogInteractions";
import { useAuth } from "../context/AuthContext";
import { addComment, toggleReaction } from "../api/blogApi";
import type { BlogComment, ReactionSummary } from "../types/blog";

vi.mock("../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../api/blogApi", () => ({
  addComment: vi.fn(),
  deleteComment: vi.fn(),
  toggleReaction: vi.fn(),
}));

const initialReactions: ReactionSummary[] = [
  { emoji: "❤️", count: 2, reactedByCurrentUser: false },
];

const initialComments: BlogComment[] = [
  {
    id: 10,
    blogId: 1,
    authorId: 1,
    authorUsername: "Preslava",
    content: "Amazing itinerary!",
    createdAt: "2026-12-05T12:00:00Z",
  },
  {
    id: 11,
    blogId: 1,
    authorId: 2,
    authorUsername: "Georgi",
    content: "Thanks for sharing!",
    createdAt: "2026-12-06T12:00:00Z",
  },
];

describe("BlogInteractions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows login prompt for guests and blocks reactions without login", async () => {
    const user = userEvent.setup();
    vi.mocked(useAuth).mockReturnValue({
      isAuthenticated: false,
      user: null,
      token: null,
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <MemoryRouter>
        <BlogInteractions
          blogId={1}
          reactions={initialReactions}
          comments={initialComments}
          onReactionsUpdated={vi.fn()}
          onCommentAdded={vi.fn()}
          onCommentDeleted={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText(/to join the conversation/i)).toBeInTheDocument();
    expect(screen.queryByTitle("Delete comment")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /❤️2/i }));
    expect(toggleReaction).not.toHaveBeenCalled();
    expect(screen.getByText("Please log in to react to stories.")).toBeInTheDocument();
  });

  it("allows authenticated user to post a comment and shows delete only for own comment", async () => {
    const user = userEvent.setup();
    const onCommentAdded = vi.fn();

    vi.mocked(useAuth).mockReturnValue({
      isAuthenticated: true,
      user: { id: 1, username: "Preslava", email: "preslava@test.com" },
      token: "mock-jwt",
      login: vi.fn(),
      logout: vi.fn(),
    });

    const createdComment: BlogComment = {
      id: 12,
      blogId: 1,
      authorId: 1,
      authorUsername: "Preslava",
      content: "Adding a second tip!",
      createdAt: "2026-12-09T09:00:00Z",
    };
    vi.mocked(addComment).mockResolvedValueOnce(createdComment);

    render(
      <MemoryRouter>
        <BlogInteractions
          blogId={1}
          reactions={initialReactions}
          comments={initialComments}
          onReactionsUpdated={vi.fn()}
          onCommentAdded={onCommentAdded}
          onCommentDeleted={vi.fn()}
        />
      </MemoryRouter>
    );

    const deleteButtons = screen.getAllByTitle("Delete comment");
    expect(deleteButtons).toHaveLength(1);

    const input = screen.getByPlaceholderText("Share your thoughts or travel tips...");
    await user.type(input, "Adding a second tip!");
    await user.click(screen.getByRole("button", { name: /^post$/i }));

    expect(addComment).toHaveBeenCalledWith(1, "Adding a second tip!");
    expect(onCommentAdded).toHaveBeenCalledWith(createdComment);
  });
});