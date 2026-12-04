import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Save, AlertTriangle } from "lucide-react";
import axios from "axios";
import { createBlog, fetchBlogById, updateBlog } from "../api/blogApi";

export default function BlogEditorPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const blogId = Number(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loadingInitial, setLoadingInitial] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditMode) return;
    if (!blogId || Number.isNaN(blogId)) {
      setError("Invalid story ID.");
      setLoadingInitial(false);
      return;
    }

    let cancelled = false;
    const loadExisting = async () => {
      try {
        const existing = await fetchBlogById(blogId);
        if (!cancelled) {
          setTitle(existing.title);
          setContent(existing.content);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load story for editing.");
        }
      } finally {
        if (!cancelled) {
          setLoadingInitial(false);
        }
      }
    };
    loadExisting();
    return () => {
      cancelled = true;
    };
  }, [isEditMode, blogId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters.");
      return;
    }
    if (content.trim().length < 10) {
      setError("Content must be at least 10 characters.");
      return;
    }

    setSaving(true);
    try {
      const payload = { title: title.trim(), content: content.trim() };
      const saved = isEditMode
        ? await updateBlog(blogId, payload)
        : await createBlog(payload);
      navigate(`/blogs/${saved.id}`);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setError("You are not authorized to edit this story.");
      } else {
        setError("Failed to save story. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
        <span className="ml-2 text-sm font-medium">Loading editor...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        to={isEditMode ? `/blogs/${blogId}` : "/blogs"}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Cancel
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {isEditMode ? "Edit Travel Story" : "Write a New Travel Story"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Share your route, local recommendations, and practical tips.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-slate-700">
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 4 Days in Chongqing: Monorails, Hotpot & Night Views"
              required
              minLength={3}
              maxLength={255}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="content" className="mb-1.5 block text-sm font-medium text-slate-700">
              Story Content
            </label>
            <textarea
              id="content"
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your itinerary, highlights, and tips..."
              required
              minLength={10}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm leading-relaxed text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link
              to={isEditMode ? `/blogs/${blogId}` : "/blogs"}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEditMode ? "Save Changes" : "Publish Story"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}