export interface TripRecommendationRequest {
    destination: string;
    budget: string;
    duration: number;
    preferences: string[];
}

export interface DayItinerary {
    day: number;
    theme: string;
    morning: string;
    afternoon: string;
    evening: string;
    estimatedCost: string;
}

export interface TripRecommendationResponse {
    destination: string;
    budget: string;
    duration: number;
    summary: string;
    fallback: boolean;
    days: DayItinerary[];
}

export interface BlogResponse{
    id: number;
  title: string;
  content: string;
  authorId: number;
  authorUsername: string;
  favoriteCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlogRequest {
  title: string;
  content: string;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}