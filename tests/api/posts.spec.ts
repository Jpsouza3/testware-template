import { test, expect } from "../fixtures/services.fixture";
import { ContractValidator } from "../../core/schema/ContractValidator";
import { postListSchema, postSchema } from "../../services/posts/schemas/post.schema";
import { buildPost } from "../data/postFactory";

test.describe("Posts API", () => {
  test("deve buscar um post pelo id", async ({ postsService }) => {
    const response = await postsService.getById(1);

    expect(response.raw.status()).toBe(200);
    ContractValidator.validate(postSchema, response.body);
    expect(response.body.id).toBe(1);
  });

  test("deve listar apenas os posts do usuário filtrado", async ({ postsService }) => {
    const response = await postsService.list({ userId: 1 });

    expect(response.raw.status()).toBe(200);
    ContractValidator.validate(postListSchema, response.body);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body.every((post) => post.userId === 1)).toBe(true);
  });

  test("deve criar um post", async ({ postsService }) => {
    const payload = buildPost({ title: "Novo post" });

    const response = await postsService.create(payload);

    expect(response.raw.status()).toBe(201);
    ContractValidator.validate(postSchema, response.body);
    expect(response.body).toMatchObject(payload);
  });

  test("deve atualizar um post", async ({ postsService }) => {
    const payload = buildPost({ title: "Título atualizado" });

    const response = await postsService.update(1, payload);

    expect(response.raw.status()).toBe(200);
    expect(response.body).toMatchObject({ id: 1, ...payload });
  });

  test("deve remover um post", async ({ postsService }) => {
    const response = await postsService.remove(1);

    expect(response.raw.status()).toBe(200);
  });

  test("deve retornar 404 para post inexistente", async ({ postsService }) => {
    const response = await postsService.getById(999999);

    expect(response.raw.status()).toBe(404);
  });
});
