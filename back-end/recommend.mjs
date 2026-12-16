import Article from "./models/Article.mjs";

export async function recommendArticle(
  favorites,
  favoriteTopics = [],
  excludedArticleId
) {
  const favoriteIds = favorites.map((f) => f._id);

  const candidateQuery = { _id: { $nin: favoriteIds } };
  if (excludedArticleId) {
    candidateQuery.arxivId = { $ne: excludedArticleId };
  }

  const candidates = await Article.find(candidateQuery, {
    _id: 1,
    arxivId: 1,
    topic: 1,
    keywords: 1,
  });
  if (candidates.length === 0) return null;

  const preferredTopics = new Set(favoriteTopics);
  const topicCandidates = candidates.filter((article) =>
    preferredTopics.has(article.topic)
  );
  const recommendationPool = topicCandidates.length > 0 ? topicCandidates : candidates;

  const topicCounts = new Map();
  const favTags = new Set();

  for (const f of favorites) {
    topicCounts.set(f.topic, (topicCounts.get(f.topic) ?? 0) + 1);
    (f.keywords ?? []).forEach((keyword) => favTags.add(keyword));
  }

  const score = (article) => {
    let s = topicCounts.get(article.topic) ?? 0;
    s += (article.keywords ?? []).filter((keyword) =>
      favTags.has(keyword)
    ).length * 2;
    return s + Math.random();
  };

  const recommendedCandidate = recommendationPool
    .map((article) => ({ article, score: score(article) }))
    .sort((a, b) => b.score - a.score)[0].article;

  return Article.findById(recommendedCandidate._id);
}
