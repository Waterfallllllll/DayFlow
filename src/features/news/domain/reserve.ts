import {
  NEWS_CATEGORY_KEYS,
  type NewsArticleDraft,
  type NewsCategory,
} from "../types";

export const RESERVE_SOURCE_NAME = "Резерв";

/** Семь категорий раздела 2.4, в порядке каталога. */
export const RESERVE_CATEGORIES: {
  id: NewsCategory;
  title: string;
  sortOrder: number;
}[] = [
  { id: "technology", title: "Технологии", sortOrder: 1 },
  { id: "science", title: "Наука", sortOrder: 2 },
  { id: "business", title: "Бизнес", sortOrder: 3 },
  { id: "culture", title: "Культура", sortOrder: 4 },
  { id: "sports", title: "Спорт", sortOrder: 5 },
  { id: "world", title: "Мир", sortOrder: 6 },
  { id: "health", title: "Здоровье", sortOrder: 7 },
];

const COPY: Record<NewsCategory, { title: string; summary: string }[]> = {
  technology: [
    {
      title: "В телефоне появился режим, который меньше сажает батарею",
      summary: "Он откладывает фоновые обновления, пока экран заблокирован.",
    },
    {
      title: "Браузер переводит страницу одной кнопкой",
      summary: "Перевод показывается рядом с исходным текстом.",
    },
    {
      title: "Новый чип ускорил обычные ноутбуки",
      summary: "Разница заметна, когда открыто несколько программ сразу.",
    },
  ],
  science: [
    {
      title: "Повторный опыт дал тот же результат",
      summary: "Исследователи провели измерение по той же схеме.",
    },
    {
      title: "Короткий сон днём улучшил внимание",
      summary: "После двадцати минут отдыха участники лучше держали задачу.",
    },
    {
      title: "Тёплая зима сдвинула срок цветения",
      summary: "Деревья в городе зацвели раньше обычного календаря.",
    },
  ],
  business: [
    {
      title: "Магазин сократил отчёт до одной страницы",
      summary: "В сводке остались выручка, расходы и остаток в кассе.",
    },
    {
      title: "Утро стало самым спокойным временем для доставки",
      summary: "Курьеры успевают развести заказы до пробок.",
    },
    {
      title: "Цены оставят прежними на ближайший месяц",
      summary: "Покупателям заранее сказали, чего ждать на кассе.",
    },
  ],
  culture: [
    {
      title: "Библиотека открыла зал для тихой работы",
      summary: "Там можно сидеть с книгой или ноутбуком.",
    },
    {
      title: "На площади покажут кино под открытым небом",
      summary: "Сеанс начнётся после заката.",
    },
    {
      title: "Музей пустил посетителей в мастерскую",
      summary: "Можно увидеть, как восстанавливают одну картину.",
    },
  ],
  sports: [
    {
      title: "Хозяева выиграли матч в дополнительное время",
      summary: "Решающий гол забили на последней минуте.",
    },
    {
      title: "Воскресный забег стартует у набережной",
      summary: "Дистанция десять километров, финиш в том же парке.",
    },
    {
      title: "Тренер оставил состав без изменений",
      summary: "На ближайшую игру выйдут те же игроки.",
    },
  ],
  world: [
    {
      title: "Между соседними городами пустят прямой поезд",
      summary: "Рейс пойдёт утром и вечером, без пересадки.",
    },
    {
      title: "Шторм задержал выход судов из порта",
      summary: "Отправка продолжится, когда утихнет ветер.",
    },
    {
      title: "На границе укоротили утреннюю очередь",
      summary: "Дополнительные окна открыты с семи до десяти.",
    },
  ],
  health: [
    {
      title: "Прогулка после ужина помогала быстрее уснуть",
      summary: "Достаточно было двадцати спокойных минут на улице.",
    },
    {
      title: "Поликлиника открыла утреннюю запись в день приёма",
      summary: "Свободное окно можно занять без талона заранее.",
    },
    {
      title: "Воду лучше выпить до тренировки",
      summary: "Так проще избежать усталости в первые полчаса.",
    },
  ],
};

export function reserveArticleUrl(category: NewsCategory, number: number): string {
  return `https://dayflow.local/seed/${category}/${number}`;
}

export function reserveSourceUrls(category: NewsCategory): {
  siteUrl: string;
  feedUrl: string;
} {
  return {
    siteUrl: `https://dayflow.local/seed/${category}`,
    feedUrl: `https://dayflow.local/seed/${category}/feed`,
  };
}

/** 21 резервная статья, по три на категорию, за последние двое суток от переданного мгновения. */
export function reserveArticles(nowIso: string): NewsArticleDraft[] {
  const origin = new Date(nowIso).getTime();

  return NEWS_CATEGORY_KEYS.flatMap((category, categoryIndex) =>
    COPY[category].map((copy, copyIndex) => {
      const index = copyIndex * NEWS_CATEGORY_KEYS.length + categoryIndex;

      return {
        id: `seed-${category}-${copyIndex + 1}`,
        title: copy.title,
        summary: copy.summary,
        category,
        source: RESERVE_SOURCE_NAME,
        url: reserveArticleUrl(category, copyIndex + 1),
        publishedAt: new Date(origin - (30 + index * 90) * 60 * 1000).toISOString(),
      };
    }),
  );
}
