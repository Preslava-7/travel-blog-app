import { Link } from "react-router-dom";
import { Heart, Calendar, User, ArrowRight } from "lucide-react";
import type { BlogPost } from "../types/blog";

interface BlogCardProps {
    blog: BlogPost;
    onToggleFavorite: (blog: BlogPost) => void;
    togglingFavoriteId: number | null;
}

export default function BlogCard({
    blog,
    onToggleFavorite,
    togglingFavoriteId,
}: BlogCardProps) {
    const formattedDate = new Date(blog.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    const cleanExcerpt = blog.content.replace(/[#>*_`]/g, "").trim();

    return (
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div>
                <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                        <User className="h-3.5 w-3.5 text-emerald-600" />
                        {blog.authorUsername}
                    </span>
                    <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formattedDate}
                    </span>
                </div>

                <Link to={`/blogs/${blog.id}`} className="group block">
                    <h2 className="line-clamp-2 text-lg font-bold text-slate-900 transition group-hover:text-emerald-700">
                        {blog.title}
                    </h2>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
                        {cleanExcerpt}
                    </p>
                </Link>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                    type="button"
                    onClick={() => onToggleFavorite(blog)}
                    disabled={togglingFavoriteId === blog.id}
                    aria-label={blog.favorited ? "Remove from favorites" : "Add to favorites"}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${blog.favorited
                        ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        } disabled:opacity-60`}
                >
                    <Heart className={`h-3.5 w-3.5 ${blog.favorited ? "fill-rose-600" : ""}`} />
                    <span>{blog.favoriteCount}</span>
                </button>

                <Link
                    to={`/blogs/${blog.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 transition hover:text-emerald-800"
                >
                    Read story
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>
        </article>
    );
}