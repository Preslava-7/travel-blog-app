import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, PenSquare, Compass, Loader2, X } from "lucide-react";
import { favoriteBlog, fetchBlogs, unfavoriteBlog } from "../api/blogApi";
import BlogCard from "../components/BlogCard";
import { useAuth } from "../context/AuthContext";
import type { BlogPost } from "../types/blog";

type FeedTab = "all" | "mine" | "favorites";

export default function BlogFeedPage() {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [blogs, setBlogs] = useState<BlogPost[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [activeSearch, setActiveSearch] = useState("");
    const [activeTab, setActiveTab] = useState<FeedTab>("all");
    const [sortBy, setSortBy] = useState<"newest" | "popular">("newest");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [togglingFavoriteId, setTogglingFavoriteId] = useState<number | null>(null);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchBlogs({
                    search: activeSearch,
                    mine: activeTab === "mine",
                    favorites: activeTab === "favorites",
                    sortBy,
                    page,
                    size: 9,
                });
                if (!cancelled) {
                    setBlogs(data.content);
                    setTotalPages(data.totalPages);
                }
            } catch {
                if (!cancelled) {
                    setError("Failed to load travel stories. Make sure the backend server is running.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [activeSearch, activeTab, sortBy, page, isAuthenticated]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(0);
        setActiveSearch(searchInput.trim());
    };

    const handleClearSearch = () => {
        setSearchInput("");
        setActiveSearch("");
        setPage(0);
    };

    const handleTabChange = (tab: FeedTab) => {
        setActiveTab(tab);
        setPage(0);
    };

    const handleToggleFavorite = async (blog: BlogPost) => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }
        setTogglingFavoriteId(blog.id);
        try {
            if (blog.favorited) {
                await unfavoriteBlog(blog.id);
            } else {
                await favoriteBlog(blog.id);
            }
            setBlogs((prev) =>
                prev
                    .map((item) =>
                        item.id === blog.id
                            ? {
                                ...item,
                                favorited: !blog.favorited,
                                favoriteCount: blog.favorited
                                    ? Math.max(0, blog.favoriteCount - 1)
                                    : blog.favoriteCount + 1,
                            }
                            : item
                    )
                    .filter((item) => !(activeTab === "favorites" && !item.favorited))
            );
        } catch {
            setError("Could not update favorite status.");
        } finally {
            setTogglingFavoriteId(null);
        }
    };

    return (
        <div className="mx-auto max-w-6xl px-4 py-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Travel Stories</h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Discover itineraries, hidden gems, and real experiences from fellow travelers.
                    </p>
                </div>

                {isAuthenticated && (
                    <Link
                        to="/blogs/new"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                        <PenSquare className="h-4 w-4" />
                        Write a Story
                    </Link>
                )}
            </div>

            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
                <form onSubmit={handleSearchSubmit} className="relative flex flex-1 gap-2">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search by destination, title, or author..."
                            className="w-full rounded-xl border border-slate-300 py-2 pl-10 pr-9 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                        {searchInput && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                    <button
                        type="submit"
                        className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                    >
                        Search
                    </button>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                    {isAuthenticated && (
                        <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                            {(["all", "mine", "favorites"] as FeedTab[]).map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => handleTabChange(tab)}
                                    className={`rounded-lg px-3 py-1.5 capitalize transition ${activeTab === tab
                                            ? "bg-white text-emerald-700 shadow-sm"
                                            : "text-slate-600 hover:text-slate-900"
                                        }`}
                                >
                                    {tab === "mine" ? "My Posts" : tab}
                                </button>
                            ))}
                        </div>
                    )}

                    <select
                        value={sortBy}
                        onChange={(e) => {
                            setSortBy(e.target.value as "newest" | "popular");
                            setPage(0);
                        }}
                        aria-label="Sort blogs"
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none"
                    >
                        <option value="newest">Newest First</option>
                        <option value="popular">Most Popular</option>
                    </select>
                </div>
            </div>

            {error && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center py-20 text-slate-500">
                    <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                    <span className="ml-2 text-sm font-medium">Loading stories...</span>
                </div>
            ) : blogs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                    <Compass className="mx-auto h-10 w-10 text-slate-400" />
                    <h2 className="mt-3 text-lg font-semibold text-slate-900">No stories found</h2>
                    <p className="mt-1 text-sm text-slate-600">
                        {activeSearch
                            ? `No posts matched "${activeSearch}". Try another keyword.`
                            : "Be the first to share a travel story with the community!"}
                    </p>
                    {isAuthenticated && (
                        <Link
                            to="/blogs/new"
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                        >
                            <PenSquare className="h-4 w-4" />
                            Create Post
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {blogs.map((blog) => (
                            <BlogCard
                                key={blog.id}
                                blog={blog}
                                onToggleFavorite={handleToggleFavorite}
                                togglingFavoriteId={togglingFavoriteId}
                            />
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="mt-8 flex items-center justify-center gap-3">
                            <button
                                type="button"
                                disabled={page === 0}
                                onClick={() => setPage((p) => Math.max(0, p - 1))}
                                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Previous
                            </button>
                            <span className="text-sm font-medium text-slate-600">
                                Page {page + 1} of {totalPages}
                            </span>
                            <button
                                type="button"
                                disabled={page + 1 >= totalPages}
                                onClick={() => setPage((p) => p + 1)}
                                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}