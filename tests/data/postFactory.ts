import { CreatePostRequest } from "../../services/posts/models/Post";

export function buildPost(
  overrides: Partial<CreatePostRequest> = {}
): CreatePostRequest {
  return {
    userId: 1,
    title: `Post de teste ${Date.now()}`,
    body: "Conteúdo gerado automaticamente pelo testware.",
    ...overrides,
  };
}
