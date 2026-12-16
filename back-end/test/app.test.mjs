import { expect } from "chai";
import request from "supertest";
import sinon from "sinon";
import app from "../app.mjs";
import Article from "../models/Article.mjs";

describe("Jargonot API", function () {
  const mockArticles = [
    { arxivId: "2026.12345", title: "Machine Learning Research", topic: "Algorithms" },
    { arxivId: "2026.23456", title: "Computer Vision Research", topic: "Computer Vision" },
    { arxivId: "2026.34567", title: "Cybersecurity Research", topic: "Algorithms" },
  ];

  afterEach(function () {
    sinon.restore();
  });

  it("returns a successful health response", async function () {
    const res = await request(app).get("/api/health");

    expect(res.status).to.equal(200);
    expect(res.body.status).to.equal("ok");
  });

  it("returns articles from the database", async function () {
    const lean = sinon.stub().resolves(mockArticles);
    const select = sinon.stub().returns({ lean });
    const find = sinon.stub(Article, "find").returns({ select });

    const res = await request(app).get("/api/articles");

    expect(res.status).to.equal(200);
    expect(res.body.articles).to.deep.equal(
      mockArticles.map((article) => ({ ...article, id: article.arxivId }))
    );
    expect(find.calledOnce).to.equal(true);
    expect(select.calledOnceWith("-body -bodyHTML")).to.equal(true);
  });

  it("returns 503 when articles cannot be loaded from the database", async function () {
    const lean = sinon.stub().rejects(new Error("Database unavailable"));
    const select = sinon.stub().returns({ lean });
    sinon.stub(Article, "find").returns({ select });
    sinon.stub(console, "error");

    const res = await request(app).get("/api/articles");

    expect(res.status).to.equal(503);
    expect(res.body.error).to.equal("Articles are not available");
  });

  it("retrieves an individual article by arXiv ID", async function () {
    const article = mockArticles[1];
    const lean = sinon.stub().resolves(article);
    sinon.stub(Article, "findOne").returns({ lean });

    const res = await request(app).get(`/api/articles/${article.arxivId}`);

    expect(res.status).to.equal(200);
    expect(res.body.id).to.equal(article.arxivId);
    expect(res.body.title).to.equal(article.title);
    expect(lean.calledOnce).to.equal(true);
  });

  it("returns 400 for an invalid arXiv article ID", async function () {
    const res = await request(app).get("/api/articles/invalid-id");

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal("Invalid arXiv article ID");
  });
});
