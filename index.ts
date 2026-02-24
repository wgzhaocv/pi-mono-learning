import { Type } from "@mariozechner/pi-ai";

export const webSearchTool = {
  name: "web_search",
  description: "A tool for searching the web",
  parameters: Type.Object({
    query: Type.String({
      description: "The query to search for",
    }),
  }),
};
