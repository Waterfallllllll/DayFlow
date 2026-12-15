import { z } from "zod";
import { ARTICLE_SIGNALS } from "@/features/adaptation/domain/signal";

export const articleSignalSchema = z.object({
  articleId: z.uuid("Некорректная статья."),
  signal: z.enum(ARTICLE_SIGNALS, {
    error: "Некорректный сигнал.",
  }),
  /** Только для UNHIDE из тоста «Отменить»: вернуть прежний savedAt без второго SAVE. */
  restoreSaved: z.boolean().optional(),
});

export type ArticleSignalInput = z.infer<typeof articleSignalSchema>;
