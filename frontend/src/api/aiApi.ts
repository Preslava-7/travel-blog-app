import api from "./axios";
import type {
  TripRecommendationRequest,
  TripRecommendationResponse,
} from "../types/travel";

export const generateTripRecommendation = async (
  payload: TripRecommendationRequest
): Promise<TripRecommendationResponse> => {
  const { data } = await api.post<TripRecommendationResponse>(
    "/v1/ai/recommendation",
    payload
  );
  return data;
};