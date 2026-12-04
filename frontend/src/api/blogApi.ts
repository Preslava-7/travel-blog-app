import api from "./axios";
import type {
  BlogComment,
  BlogFilterParams,
  BlogPage,
  BlogPost,
  BlogUpsertRequest,
  ReactionSummary,
} from "../types/blog";

export const fetchBlogs = async (params: BlogFilterParams = {}): Promise<BlogPage> => {
  const response = await api.get<BlogPage>("/blogs", {
    params: {
      search: params.search || undefined,
      mine: params.mine || false,
      favorites: params.favorites || false,
      sortBy: params.sortBy || "newest",
      page: params.page ?? 0,
      size: params.size ?? 9,
    },
  });
  return response.data;
};

export const fetchBlogById = async (id: number): Promise<BlogPost> => {
  const response = await api.get<BlogPost>(`/blogs/${id}`);
  return response.data;
};

export const createBlog = async (data: BlogUpsertRequest): Promise<BlogPost> => {
  const response = await api.post<BlogPost>("/blogs", data);
  return response.data;
};

export const updateBlog = async (id: number, data: BlogUpsertRequest): Promise<BlogPost> => {
  const response = await api.put<BlogPost>(`/blogs/${id}`, data);
  return response.data;
};

export const deleteBlog = async (id: number): Promise<void> => {
  await api.delete(`/blogs/${id}`);
};

export const favoriteBlog = async (id: number): Promise<void> => {
  await api.post(`/blogs/${id}/favorite`);
};

export const unfavoriteBlog = async (id: number): Promise<void> => {
  await api.delete(`/blogs/${id}/favorite`);
};

export const fetchComments = async (blogId: number): Promise<BlogComment[]> => {
  const response = await api.get<BlogComment[]>(`/blogs/${blogId}/comments`);
  return response.data;
};

export const addComment = async (blogId: number, content: string): Promise<BlogComment> => {
  const response = await api.post<BlogComment>(`/blogs/${blogId}/comments`, { content });
  return response.data;
};

export const deleteComment = async (blogId: number, commentId: number): Promise<void> => {
  await api.delete(`/blogs/${blogId}/comments/${commentId}`);
};

export const toggleReaction = async (
  blogId: number,
  emoji: string
): Promise<ReactionSummary[]> => {
  const response = await api.post<ReactionSummary[]>(`/blogs/${blogId}/reactions`, { emoji });
  return response.data;
};