# Como criar um Service

Este guia usa o exemplo de `/posts` (API pública [JSONPlaceholder](https://jsonplaceholder.typicode.com)) para mostrar o fluxo completo: **interface → schema → service → fixture → teste**.

## Visão geral das camadas

```text
tests/api/posts.spec.ts          ← regras de negócio e asserções (expect)
        │ recebe via fixture
tests/fixtures/services.fixture.ts  ← monta os services (único lugar com `new`)
        │
services/posts/PostsService.ts   ← sabe as rotas e monta as chamadas
        │ depende da interface
core/http/HttpClient.ts          ← contrato HTTP (ADR-001)
        │ implementado por
core/http/PlaywrightHttpClient.ts
```

| Camada | Pode | Não pode |
|---|---|---|
| **Teste** | Usar services, fazer `expect`, validar contrato | Montar URL, headers ou body na mão |
| **Fixture** | Instanciar `HttpClient` e services | Conter lógica de teste |
| **Service** | Conhecer rotas, params e tipos | Fazer `expect`, importar Playwright |
| **Models (interfaces)** | Descrever request/response | Ter lógica |

## Estrutura de um recurso

```text
services/
└── posts/
    ├── PostsService.ts      # métodos do recurso
    ├── models/
    │   └── Post.ts          # interfaces de request/response
    └── schemas/
        └── post.schema.ts   # JSON Schema tipado (contrato)
```

## Passo a passo

### 1. Interfaces (`models/`)

Descreva o que a API **devolve** e o que você **envia**. Derive os tipos de request da interface principal sempre que possível:

```ts
export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

export type CreatePostRequest = Omit<Post, "id">;
```

### 2. Schema (`schemas/`)

Tipe o schema com `JSONSchemaType<T>`. Assim, se a interface mudar e o schema não, o TypeScript quebra a compilação:

```ts
export const postSchema: JSONSchemaType<Post> = {
  type: "object",
  properties: { id: { type: "integer" }, /* ... */ },
  required: ["id", "userId", "title", "body"],
  additionalProperties: false,
};
```

### 3. Service

- Recebe `HttpClient` (a **interface**, não o `PlaywrightHttpClient`) e a `baseUrl` no construtor.
- Um método por operação, com nome de negócio (`getById`, `create`...).
- Retorna `HttpResponse<T>` completo — quem decide o que validar é o teste.

```ts
export class PostsService {
  constructor(private readonly http: HttpClient, private readonly baseUrl: string) {}

  getById(id: number): Promise<HttpResponse<Post>> {
    return this.http.get<Post>(`${this.baseUrl}/posts/${id}`);
  }
}
```

### 4. Fixture

Registre o service em `tests/fixtures/services.fixture.ts`:

```ts
type ServiceFixtures = {
  httpClient: HttpClient;
  postsService: PostsService;
};

export const test = base.extend<ServiceFixtures>({
  httpClient: async ({ request }, use) => use(new PlaywrightHttpClient(request)),
  postsService: async ({ httpClient }, use) =>
    use(new PostsService(httpClient, config.postsApiUrl)),
});
```

A URL vem do `EnvironmentConfig` (arquivo `.env.<ENV>`), nunca fixa no código.

### 5. Teste

Importe `test`/`expect` da fixture, **não** de `@playwright/test`:

```ts
import { test, expect } from "../fixtures/services.fixture";

test("deve buscar um post pelo id", async ({ postsService }) => {
  const response = await postsService.getById(1);

  expect(response.raw.status()).toBe(200);
  ContractValidator.validate(postSchema, response.body);
  expect(response.body.id).toBe(1);
});
```

Para massa de dados, use factories em `tests/data/` (ex.: `buildPost({ title: "x" })`) e sobrescreva só o campo relevante ao cenário.

## Checklist para um novo recurso

- [ ] `services/<recurso>/models/*.ts` com as interfaces
- [ ] `services/<recurso>/schemas/*.schema.ts` tipado com `JSONSchemaType`
- [ ] `services/<recurso>/<Recurso>Service.ts` dependendo de `HttpClient`
- [ ] Variável de URL no `.env.example` e no `EnvironmentConfig`
- [ ] Fixture registrada em `tests/fixtures/services.fixture.ts`
- [ ] Testes em `tests/api/<recurso>.spec.ts`
