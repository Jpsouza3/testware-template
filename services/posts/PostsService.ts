import { HttpClient } from "../../core/http/HttpClient";
import { HttpResponse } from "../../core/http/HttpResponse";
import {
  CreatePostRequest,
  ListPostsFilter,
  Post,
  UpdatePostRequest,
} from "./models/Post";

export class PostsService {
  private readonly resource = "/posts";

  constructor(
    private readonly http: HttpClient,
    private readonly baseUrl: string
  ) {}

  list(filter?: ListPostsFilter): Promise<HttpResponse<Post[]>> {
    const params = filter?.userId
      ? { userId: String(filter.userId) }
      : undefined;

    return this.http.get<Post[]>(this.url(), undefined, { params });
  }

  getById(id: number): Promise<HttpResponse<Post>> {
    return this.http.get<Post>(this.url(id));
  }

  create(payload: CreatePostRequest): Promise<HttpResponse<Post>> {
    return this.http.post<Post>(this.url(), { json: payload });
  }

  update(id: number, payload: UpdatePostRequest): Promise<HttpResponse<Post>> {
    return this.http.put<Post>(this.url(id), { json: payload });
  }

  remove(id: number): Promise<HttpResponse<Record<string, never>>> {
    return this.http.delete<Record<string, never>>(this.url(id));
  }

  private url(id?: number): string {
    const path = id === undefined ? this.resource : `${this.resource}/${id}`;
    return `${this.baseUrl}${path}`;
  }
}
