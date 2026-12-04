import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Send, Trash2, Loader2 } from "lucide-react";
import { addComment, deleteComment, toggleReaction } from "../api/blogApi";
import { useAuth } from "../context/AuthContext";
import type { BlogComment, ReactionSummary } from "../types/blog";

interface BlogInteractionsProps {
    blogId: number;
    reactions: ReactionSummary[];
    comments: BlogComment[];
    onReactionsUpdated: (updated: ReactionSummary[]) => void;
    onCommentAdded: (created: BlogComment) => void;
    onCommentDeleted: (commentId: number) => void;
}

export default function BlogInteractions({
    blogId,
    reactions,
    comments,
    onReactionsUpdated,
    onCommentAdded,
    onCommentDeleted,
}: BlogInteractionsProps) {
    const { isAuthenticated, user } = useAuth();
    const [commentText, setCommentText] = useState("");
    const [submittingComment, setSubmittingComment] = useState(false);
    const [togglingEmoji, setTogglingEmoji] = useState<string | null>(null);
    const [deletingCommentId, setDeletingCommentId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleEmojiClick = async (emoji: string) => {
        if (!isAuthenticated) {
            setError("Please log in to react to stories.");
            return;
        }
        setError(null);
        setTogglingEmoji(emoji);
        try {
            const updated = await toggleReaction(blogId, emoji);
            onReactionsUpdated(updated);
        } catch {
            setError("Could not update reaction. Please try again.");
        } finally {
            setTogglingEmoji(null);
        }
    };

    const handleCommentSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const trimmed = commentText.trim();
        if (trimmed.length < 2) {
            setError("Comment must be at least 2 characters.");
            return;
        }
        setError(null);
        setSubmittingComment(true);
        try {
            const created = await addComment(blogId, trimmed);
            onCommentAdded(created);
            setCommentText("");
        } catch {
            setError("Failed to post comment. Please try again.");
        } finally {
            setSubmittingComment(false);
        }
    };

    const handleDeleteComment = async (commentId: number) => {
        setError(null);
        setDeletingCommentId(commentId);
        try {
            await deleteComment(blogId, commentId);
            onCommentDeleted(commentId);
        } catch {
            setError("Failed to delete comment.");
        } finally {
            setDeletingCommentId(null);
        }
    };

    const canDeleteComment = (comment: BlogComment) => {
        if (!isAuthenticated || !user) return false;
        if (user.id !== undefined) return user.id === comment.authorId;
        return user.username.toLowerCase() === comment.authorUsername.toLowerCase();
    };

    return (
        <section className="mt-8 space-y-8 border-t border-slate-200 pt-8">
            <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Reactions
                </h3>
                <div className="flex flex-wrap gap-2">
                    {reactions.map((item) => (
                        <button
                            key={item.emoji}
                            type="button"
                            onClick={() => handleEmojiClick(item.emoji)}
                            disabled={togglingEmoji === item.emoji}
                            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${item.reactedByCurrentUser
                                ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                                } disabled:opacity-60`}
                        >
                            <span className="text-base">{item.emoji}</span>
                            <span>{item.count}</span>
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div>
                <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
                    <MessageSquare className="h-5 w-5 text-emerald-600" />
                    Comments ({comments.length})
                </h3>

                {isAuthenticated ? (
                    <form onSubmit={handleCommentSubmit} className="mb-6 flex flex-col gap-3 sm:flex-row">
                        <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Share your thoughts or travel tips..."
                            maxLength={500}
                            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                        <button
                            type="submit"
                            disabled={submittingComment || commentText.trim().length < 2}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submittingComment ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                            Post
                        </button>
                    </form>
                ) : (
                    <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                        <Link to="/login" className="font-semibold text-emerald-600 hover:underline">
                            Log in
                        </Link>{" "}
                        to join the conversation and react to this story.
                    </div>
                )}

                {comments.length === 0 ? (
                    <p className="text-sm text-slate-500">No comments yet. Be the first to reply!</p>
                ) : (
                    <div className="space-y-3">
                        {comments.map((comment) => (
                            <div
                                key={comment.id}
                                className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
                            >
                                <div>
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className="font-semibold text-slate-900">{comment.authorUsername}</span>
                                        <span className="text-slate-400">•</span>
                                        <span className="text-slate-500">
                                            {new Date(comment.createdAt).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "numeric",
                                                year: "numeric",
                                            })}
                                        </span>
                                    </div>
                                    <p className="mt-1.5 text-sm text-slate-700">{comment.content}</p>
                                </div>

                                {canDeleteComment(comment) && (
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteComment(comment.id)}
                                        disabled={deletingCommentId === comment.id}
                                        title="Delete comment"
                                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}