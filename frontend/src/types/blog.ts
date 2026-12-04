export interface ReactionSummary {
  emoji: string;
  count: number;
  reactedByCurrentUser: boolean;
}

export interface BlogComment {
  id: number;
  blogId: number;
  authorId: number;
  authorUsername: string;
  content: string;
  createdAt: string;
}

export interface BlogPost {
  id: number;
  title: string;
  content: string;
  authorId: number;
  authorUsername: string;
  favoriteCount: number;
  favorited: boolean;
  reactions: ReactionSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface BlogPage {
  content: BlogPost[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface BlogUpsertRequest {
  title: string;
  content: string;
}

export interface BlogFilterParams {
  search?: string;
  mine?: boolean;
  favorites?: boolean;
  sortBy?: "newest" | "popular";
  page?: number;
  size?: number;
}