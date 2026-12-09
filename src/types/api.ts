// Типи відповідей /api/v1 — повторюють типи з вебу (lib/data/*)

export type ApiErrorBody = {
  code: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type BudgetOverview = {
  remaining: number;
  daysLeft: number;
  dailyLimit: number;
  spent: number;
  // YYYY-MM-DD
  startDate: string;
  endDate: string;
};

export type HomeResponse = {
  overview: BudgetOverview;
  pendingCount: number;
};
