import { JSONSchemaType } from "ajv";
import { Post } from "../models/Post";

export const postSchema: JSONSchemaType<Post> = {
  type: "object",
  properties: {
    id: { type: "integer" },
    userId: { type: "integer" },
    title: { type: "string" },
    body: { type: "string" },
  },
  required: ["id", "userId", "title", "body"],
  additionalProperties: false,
};

export const postListSchema: JSONSchemaType<Post[]> = {
  type: "array",
  items: postSchema,
};
