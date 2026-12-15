"use server";

import { refresh } from "next/cache";
import { articleSignalSchema } from "@/features/news/schema";
import {
  recordArticleSignalForUser,
  restoreHiddenForUser,
} from "@/features/news/server/articles";
import { ingestFeeds } from "@/features/news/server/ingest";
import type {
  ArticleSignalResult,
  RefreshFeedsResult,
} from "@/features/news/types";
import {
  actionFail,
  UNEXPECTED_MESSAGE,
  type ActionResult,
} from "@/server/result";
import { getDemoUser } from "@/server/user/get-demo-user";

async function perform<T>(
  work: () => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  try {
    const result = await work();
    if (result.ok) refresh();
    return result;
  } catch (error) {
    console.error(error);
    return actionFail("UNEXPECTED", UNEXPECTED_MESSAGE);
  }
}

export async function refreshFeeds(): Promise<ActionResult<RefreshFeedsResult>> {
  return perform(async () => {
    await getDemoUser();
    const data = await ingestFeeds();
    return { ok: true, data };
  });
}

export async function recordArticleSignal(
  input: unknown,
): Promise<ActionResult<ArticleSignalResult>> {
  const parsed = articleSignalSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail("VALIDATION", "Некорректный сигнал.");
  }

  return perform(async () => {
    const user = await getDemoUser();
    return recordArticleSignalForUser(
      user.id,
      user.timezone,
      parsed.data.articleId,
      parsed.data.signal,
      parsed.data.restoreSaved ?? false,
    );
  });
}

export async function restoreHiddenArticles(): Promise<
  ActionResult<{ restored: number }>
> {
  return perform(async () => {
    const user = await getDemoUser();
    return restoreHiddenForUser(user.id);
  });
}
