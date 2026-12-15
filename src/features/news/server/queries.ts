import "server-only";

import { io } from "next/cache";
import {
  loadRankedFeed,
  loadSavedArticles,
} from "@/features/news/server/articles";
import type { NewsFeedItem, RankedFeedPanel } from "@/features/news/types";
import { getDemoUser } from "@/server/user/get-demo-user";

export async function getRankedFeed(): Promise<RankedFeedPanel> {
  await io();
  const user = await getDemoUser();
  return loadRankedFeed(user.id);
}

export async function getSavedArticles(): Promise<NewsFeedItem[]> {
  await io();
  const user = await getDemoUser();
  return loadSavedArticles(user.id);
}
