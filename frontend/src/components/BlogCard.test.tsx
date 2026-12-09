import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import BlogCard from "./BlogCard";
import type { BlogPost } from "../types/blog";

const sampleBlog: BlogPost = {
  id: 42,
  title: "Weekend in Rhodope Mountains",
  content: "## Day 1\nExploring **Trigrad Gorge** and hidden villages.",
  authorId: 7,
  authorUsername: "Preslava",
  favoriteCount: 5,
  favorited: false,
  reactions: [],
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-01T10:00:00Z",
};

describe("BlogCard", () => {
  it("renders blog title, author, cleaned excerpt, and favorite count", () => {
    render(
      <MemoryRouter>
        <BlogCard
          blog={sampleBlog}
          onToggleFavorite={vi.fn()}
          togglingFavoriteId={null}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("Weekend in Rhodope Mountains")).toBeInTheDocument();
    expect(screen.getByText("Preslava")).toBeInTheDocument();
    expect(
      screen.getByText(/Day 1 Exploring Trigrad Gorge and hidden villages\./)
    ).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("calls onToggleFavorite when the favorite button is clicked", async () => {
    const user = userEvent.setup();
    const onToggleFavorite = vi.fn();

    render(
      <MemoryRouter>
        <BlogCard
          blog={sampleBlog}
          onToggleFavorite={onToggleFavorite}
          togglingFavoriteId={null}
        />
      </MemoryRouter>
    );

    const favButton = screen.getByRole("button", { name: /add to favorites/i });
    await user.click(favButton);

    expect(onToggleFavorite).toHaveBeenCalledTimes(1);
    expect(onToggleFavorite).toHaveBeenCalledWith(sampleBlog);
  });
});