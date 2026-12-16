import "dotenv/config";
import { expect } from "chai";
import request from "supertest";
import sinon from "sinon";
import jwt from "jsonwebtoken";
import app from "../app.mjs";
import Article from "../models/Article.mjs";
import User from "../models/User.mjs";

const makeArticle = (arxivId, title, topic) => {
  const article = {
    _id: `article-${arxivId}`,
    arxivId,
    title,
    topic,
    keywords: [],
    toObject() {
      return { ...this };
    },
  };
  return article;
};

describe("Favourites API", () => {
  let favorite;
  let candidate;
  let user;
  let token;

  before(async () => {
    process.env.JWT_SECRET = "favorites-test-secret";
    token = jwt.sign({ id: "test-user" }, process.env.JWT_SECRET);
    favorite = makeArticle("2026.00001", "Test favourite", "Algorithms");
    candidate = makeArticle("2026.00002", "Test recommendation", "Algorithms");
    user = {
      id: "test-user",
      favorites: [favorite],
      favoriteTopics: ["Algorithms"],
      save: sinon.stub().resolves(),
    };
    user.favorites.push = (id) => (user.favorites.pushedId = id);
    user.favorites.pull = (id) => {
      user.favorites = user.favorites.filter((article) => article._id !== id);
    };
    user.favorites.some = (predicate) => [favorite].some(predicate);

    sinon.stub(User, "findById").callsFake(() => {
      const result = Promise.resolve(user);
      result.populate = async () => user;
      return result;
    });

    sinon.stub(Article, "findOne").callsFake(({ arxivId }) => {
      const article = arxivId === favorite.arxivId ? favorite : null;
      const result = Promise.resolve(article);

      result.select = async () => article;

      return result;
    });
    sinon.stub(Article, "find").resolves([candidate]);
    sinon
      .stub(Article, "findById")
      .callsFake(async (id) => (id === candidate._id ? candidate : null));
  });

  after(() => {
    sinon.restore();
  });

  describe("GET /api/favorites", () => {
    it("returns an array of favourite articles", async () => {
      const res = await request(app)
        .get("/api/favorites")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).to.equal(200);
      expect(res.body.data).to.be.an("array");
      expect(res.body.data).to.have.length.greaterThan(0);
    });

    it("marks every returned article as a favourite", async () => {
      const res = await request(app)
        .get("/api/favorites")
        .set("Authorization", `Bearer ${token}`);
      res.body.data.forEach((a) => expect(a.isFavorite).to.equal(true));
    });
  });

  describe("GET /api/favorites/recommended", () => {
    it("returns a single article", async () => {
      const res = await request(app)
        .get("/api/favorites/recommended")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).to.equal(200);
      expect(res.body.data).to.be.an("object");
      expect(res.body.data).to.have.property("id");
    });

    it("scores projected candidate fields and loads only the selected article", async () => {
      const res = await request(app)
        .get("/api/favorites/recommended")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).to.equal(200);
      expect(Article.find.firstCall.args[1]).to.deep.equal({
        _id: 1,
        arxivId: 1,
        topic: 1,
        keywords: 1,
      });
      expect(Article.findById.calledWith(candidate._id)).to.equal(true);
    });

    it("does not recommend an article already favourited", async () => {
      const favs = await request(app)
        .get("/api/favorites")
        .set("Authorization", `Bearer ${token}`);
      const rec = await request(app)
        .get("/api/favorites/recommended")
        .set("Authorization", `Bearer ${token}`);
      const favIds = favs.body.data.map((a) => String(a.id));
      expect(favIds).to.not.include(String(rec.body.data.id));
      expect(rec.body.data.isFavorite).to.equal(false);
    });

    it("returns the same article on repeated calls", async () => {
      const first = await request(app)
        .get("/api/favorites/recommended")
        .set("Authorization", `Bearer ${token}`);
      const second = await request(app)
        .get("/api/favorites/recommended")
        .set("Authorization", `Bearer ${token}`);
      expect(first.body.data.id).to.equal(second.body.data.id);
    });
  });

  describe("DELETE /api/favorites/:articleId", () => {
    it("404s for an article that is not a favourite", async () => {
      const res = await request(app)
        .delete("/api/favorites/2026.99999")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).to.equal(404);
    });
    it("removes an existing favourite", async () => {
      const res = await request(app)
        .delete(`/api/favorites/${favorite.arxivId}`)
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).to.equal(204);
    });
  });
});
