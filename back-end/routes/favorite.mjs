import { Router } from "express";
import Article from "../models/Article.mjs";
import User from "../models/User.mjs";
import { recommendArticle } from "../recommend.mjs";
import { param, validationResult } from "express-validator";
import authenticateToken from "../middleware/authenticateToken.mjs";

const router = Router();
router.use(authenticateToken);

const loadFavorites = async (userId) => {
  const user = await User.findById(userId).populate({
    path: "favorites",
    select:
      "arxivId title authors abstract topic publication thumbnailUrl publishedDate readingTimeMinutes",
  });

  return user?.favorites ?? [];
};

const validateArticleId = [
  param("articleId")
    .matches(/^\d{4}\.\d{4,5}$/)
    .withMessage("Invalid arXiv article id"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

router.get("/", async (req, res) => {
  try {
    const favorites = await loadFavorites(req.user.id);
    return res.json({
      data: favorites.map((article) => ({
        ...article.toObject(),
        id: article.arxivId,
        isFavorite: true,
      })),
    });
  } catch (error) {
    console.error("Failed to load favorites:", error);
    return res.status(500).json({ error: "Unable to load favorites" });
  }
});

router.get("/recommended", async (req, res) => {
  const excludedArticleId = req.query.exclude;
  if (
    excludedArticleId !== undefined &&
    (typeof excludedArticleId !== "string" ||
      !/^\d{4}\.\d{4,5}$/.test(excludedArticleId))
  ) {
    return res.status(400).json({ error: "Invalid excluded article ID" });
  }

  try {
    const user = await User.findById(req.user.id).populate({
      path: "favorites",
      select: "topic keywords",
    });
    const article = await recommendArticle(
      user?.favorites ?? [],
      user?.favoriteTopics ?? [],
      excludedArticleId
    );

    if (!article) {
      return res.status(404).json({ error: "No recommendation available" });
    }

    return res.json({
      data: { ...article.toObject(), id: article.arxivId, isFavorite: false },
    });
  } catch (error) {
    console.error("Failed to get recommendation:", error);
    return res.status(500).json({ error: "Unable to get recommendation" });
  }
});

router.post("/:articleId", validateArticleId, async (req, res) => {
  const { articleId } = req.params;

  const article = await Article.findOne({
    arxivId: articleId,
  }).select("_id");
  if (!article) return res.status(404).json({ error: "Article not found" });

  const user = await User.findById(req.user.id);
  if (user.favorites.some((id) => id.equals(article._id))) {
    return res.status(409).json({ error: "Already a favourite" });
  }

  user.favorites.push(article._id);
  await user.save();
  res.status(201).json({
    message: "Favourite added successfully",
    articleId,
  });
});

router.delete("/:articleId", validateArticleId, async (req, res) => {
  const article = await Article.findOne({
    arxivId: req.params.articleId,
  }).select("_id");
  if (!article) return res.status(404).json({ error: "Favourite not found" });

  const user = await User.findById(req.user.id);
  const before = user.favorites.length;
  user.favorites.pull(article._id);

  if (user.favorites.length === before) {
    return res.status(404).json({ error: "Favourite not found" });
  }

  await user.save();
  res.status(204).end();
});

export default router;
