import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  Heart,
  Loader2,
  Trash2,
  User,
} from "lucide-react";
import {
  deleteBlog,
  favoriteBlog,
  fetchBlogById,
  fetchComments,
  unfavoriteBlog,
} from "../api/blogApi";
import BlogInteractions from "../components/BlogInteractions";
import { useAuth } from "../context/AuthContext";
import type { BlogComment, BlogPost, ReactionSummary } from "../types/blog";

export default function BlogDetailPage() {
  const { id } = useParams();
  const blogId = Number(id);
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingFav, setTogglingFav] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!blogId || Number.isNaN(blogId)) {
      setError("Invalid blog ID.");
      setLoading(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [blogData, commentsData] = await Promise.all([
          fetchBlogById(blogId),
          fetchComments(blogId),
        ]);
        if (!cancelled) {
          setBlog(blogData);
          setComments(commentsData);
        }
      } catch {
        if (!cancelled) {
          setError("Story not found or failed to load.");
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
  }, [blogId]);

  const isAuthor =
    Boolean(isAuthenticated && user && blog) &&
    (user?.id !== undefined
      ? user.id === blog?.authorId
      : user?.username.toLowerCase() === blog?.authorUsername.toLowerCase());

  const handleToggleFavorite = async () => {
    if (!blog) return;
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setTogglingFav(true);
    try {
      if (blog.favorited) {
        await unfavoriteBlog(blog.id);
      } else {
        await favoriteBlog(blog.id);
      }
      setBlog({
        ...blog,
        favorited: !blog.favorited,
        favoriteCount: blog.favorited
          ? Math.max(0, blog.favoriteCount - 1)
          : blog.favoriteCount + 1,
      });
    } finally {
      setTogglingFav(false);
    }
  };

  const handleDelete = async () => {
    if (!blog || !window.confirm("Are you sure you want to delete this story?")) return;
    setDeleting(true);
    try {
      await deleteBlog(blog.id);
      navigate("/blogs");
    } catch {
      setError("You are not authorized to delete this story.");
      setDeleting(false);
    }
  };

  const handleReactionsUpdated = (updated: ReactionSummary[]) => {
    setBlog((prev) => (prev ? { ...prev, reactions: updated } : prev));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
        <span className="ml-2 text-sm font-medium">Loading story...</span>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
          <p className="font-semibold">{error || "Story not found."}</p>
          <Link
            to="/blogs"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to all stories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <Link
        to="/blogs"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to stories
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <User className="h-4 w-4 text-emerald-600" />
              {blog.authorUsername}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {new Date(blog.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleFavorite}
              disabled={togglingFav}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                blog.favorited
                  ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Heart className={`h-4 w-4 ${blog.favorited ? "fill-rose-600" : ""}`} />
              <span>{blog.favoriteCount}</span>
            </button>

            {isAuthor && (
              <>
                <Link
                  to={`/blogs/${blog.id}/edit`}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {blog.title}
        </h1>

        <div className="mt-6 space-y-4 whitespace-pre-line text-base leading-relaxed text-slate-700">
          {blog.content}
        </div>

        <BlogInteractions
          blogId={blog.id}
          reactions={blog.reactions}
          comments={comments}
          onReactionsUpdated={handleReactionsUpdated}
          onCommentAdded={(created) => setComments((prev) => [created, ...prev])}
          onCommentDeleted={(commentId) =>
            setComments((prev) => prev.filter((c) => c.id !== commentId))
          }
        />
      </div>
    </article>
  );
}