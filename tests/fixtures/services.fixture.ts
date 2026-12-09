import { test as base } from "@playwright/test";
import { config } from "../../core/config/EnvironmentConfig";
import { HttpClient } from "../../core/http/HttpClient";
import { PlaywrightHttpClient } from "../../core/http/PlaywrightHttpClient";
import { PostsService } from "../../services/posts/PostsService";

type ServiceFixtures = {
  httpClient: HttpClient;
  postsService: PostsService;
};

export const test = base.extend<ServiceFixtures>({
  httpClient: async ({ request }, use) => {
    await use(new PlaywrightHttpClient(request));
  },

  postsService: async ({ httpClient }, use) => {
    await use(new PostsService(httpClient, config.postsApiUrl));
  },
});

export { expect } from "@playwright/test";
