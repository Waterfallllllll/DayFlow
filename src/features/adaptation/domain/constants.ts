/** Миллидоли. 1000 на экране — это 1,00. */
export const WEIGHT_MIN = 200;
export const WEIGHT_MAX = 2500;
export const WEIGHT_INITIAL = 1000;
export const WEIGHT_STEP = 50;
export const LEARNING_RATE_NUMERATOR = 3;
export const LEARNING_RATE_DENOMINATOR = 5;
export const STEP_CLAMP = 250;
export const DAILY_ABS_CAP = 800;

export const RECENCY_12H = 1000;
export const RECENCY_48H = 850;
export const RECENCY_7D = 600;
export const RECENCY_OLDER = 350;
export const READ_FACTOR = 650;
export const UNREAD_FACTOR = 1000;

export const DIVERSITY_WINDOW = 12;
export const DIVERSITY_LIMIT = 5;
export const CANDIDATE_POOL = 40;
export const FEED_FRESH_DAYS = 14;
export const MIN_ELIGIBLE = 8;

export const COMPARISON_LIMIT = 5;
export const JOURNAL_LIMIT = 15;

const HOUR_MS = 60 * 60 * 1000;

export const RECENCY_12H_MS = 12 * HOUR_MS;
export const RECENCY_48H_MS = 48 * HOUR_MS;
export const RECENCY_7D_MS = 7 * 24 * HOUR_MS;
export const FEED_FRESH_MS = FEED_FRESH_DAYS * 24 * HOUR_MS;
