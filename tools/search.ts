import { Type } from "@mariozechner/pi-ai";

export const searchTool = {
  name: "search",
  description: "A tool for searching the web",
  parameters: Type.Object({
    query: Type.String({
      description: "The query to search for",
    }),
    language: Type.Optional(
      Type.String({
        description:
          "The language to search in, e.g. 'en', 'zh'. Defaults to 'en'",
        default: "en",
      }),
    ),
  }),
};

type SearxngResult = {
  query: string;
  number_of_results: number;
  results: {
    url: string;
    title: string;
    content: string;
    score: number;
  }[];
};

export type WebSearchArguments = {
  query: string;
  language?: string;
};

export const webSearch = async ({
  query,
  language = "en",
}: {
  query: string;
  language?: string;
}) => {
  const response = await fetch(
    `http://localhost:8888/search?q=${query}&format=json&language=${language}`,
  );
  const data = (await response.json()) as SearxngResult;
  const forAIResults = data.results
    .map((result: SearxngResult["results"][number]) => ({
      url: result.url,
      title: `${result.title}`,
      content: `${result.content}`,
      score: result.score,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  return forAIResults;
};
