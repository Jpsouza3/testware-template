export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

export type CreatePostRequest = Omit<Post, "id">;

export type UpdatePostRequest = Omit<Post, "id">;

export interface ListPostsFilter {
  userId?: number;
}
