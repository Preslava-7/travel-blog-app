import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "./axios";
import { createBlog, fetchBlogs, toggleReaction } from "./blogApi";

vi.mock("./axios", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("blogApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls GET /blogs with default query parameters", async () => {
    const mockPage = {
      content: [],
      totalPages: 0,
      totalElements: 0,
      number: 0,
      size: 9,
      first: true,
      last: true,
    };
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockPage });

    const result = await fetchBlogs();

    expect(api.get).toHaveBeenCalledWith("/blogs", {
      params: {
        search: undefined,
        mine: false,
        favorites: false,
        sortBy: "newest",
        page: 0,
        size: 9,
      },
    });
    expect(result).toEqual(mockPage);
  });

  it("passes custom search, filter, and pagination params to GET /blogs", async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: { content: [] } });

    await fetchBlogs({
      search: "Sofia",
      mine: true,
      sortBy: "popular",
      page: 2,
      size: 6,
    });

    expect(api.get).toHaveBeenCalledWith("/blogs", {
      params: {
        search: "Sofia",
        mine: true,
        favorites: false,
        sortBy: "popular",
        page: 2,
        size: 6,
      },
    });
  });

  it("sends POST request when creating a blog or toggling a reaction", async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: { id: 1, title: "Trip", content: "Details here" },
    });
    await createBlog({ title: "Trip", content: "Details here" });
    expect(api.post).toHaveBeenCalledWith("/blogs", {
      title: "Trip",
      content: "Details here",
    });

    vi.mocked(api.post).mockResolvedValueOnce({
      data: [{ emoji: "🔥", count: 1, reactedByCurrentUser: true }],
    });
    const reactions = await toggleReaction(1, "🔥");
    expect(api.post).toHaveBeenCalledWith("/blogs/1/reactions", { emoji: "🔥" });
    expect(reactions[0].count).toBe(1);
  });
});