import { apiClient, ApiError } from "@/lib/apiClient";
import type { EventType } from "@/types/api";
import { useApi } from "./useApi";

export interface Article {
  id: number;
  event_id: number;
  title: string;
  content: string;
  featured_image?: string;
  media_files?: string[];
  author?: string;
  published_at?: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  event_type?: EventType;
  event_title?: string;
  event_slug?: string;
  /** The event's main image; only in lists */
  event_image?: string;
  start_date?: string;
  end_date?: string;
  location?: string;
  curator?: string;
}

/** The published article of an event, or null if it has none. */
export const useArticleByEvent = (eventId: number | undefined) => {
  const { data, loading, error } = useApi<Article | null>(async () => {
    if (!eventId) return null;
    try {
      const response = await apiClient.getArticleByEvent(eventId);
      return response.data;
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  }, [eventId]);

  return { article: data ?? null, loading, error };
};

/** All articles, published or not (admin). */
export const useAdminArticles = () => {
  const { data, loading, error, refetch } = useApi(
    async () => (await apiClient.getAdminArticles()).data as Article[],
    []
  );

  return {
    articles: data ?? [],
    loading,
    error: error?.message ?? null,
    refetch,
  };
};
