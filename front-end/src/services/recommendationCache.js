import axios from "axios";

const recommendationCache = new Map();
const recommendationRequests = new Map();

export function getRecommendedArticle(token, excludeArticleId) {
  if (!excludeArticleId) {
    const cachedArticle = recommendationCache.get(token);
    if (cachedArticle) {
      return Promise.resolve(cachedArticle);
    }

    const cachedRequest = recommendationRequests.get(token);
    if (cachedRequest) {
      return cachedRequest;
    }
  }

  const request = axios
    .get("/api/favorites/recommended", {
      headers: { Authorization: `Bearer ${token}` },
      params: excludeArticleId ? { exclude: excludeArticleId } : undefined,
    })
    .then(({ data }) => {
      if (recommendationRequests.get(token) === request) {
        recommendationCache.set(token, data.data);
      }
      return data.data;
    })
    .finally(() => {
      if (recommendationRequests.get(token) === request) {
        recommendationRequests.delete(token);
      }
    });

  recommendationRequests.set(token, request);
  return request;
}

export function invalidateRecommendedArticle(token) {
  recommendationCache.delete(token);
  recommendationRequests.delete(token);
}
