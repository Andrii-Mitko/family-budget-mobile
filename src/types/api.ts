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

export type PickerGroup = {
  id: string;
  name: string;
  icon: string | null;
  categories: { id: string; name: string }[];
};

export type ExpenseListItem = {
  id: string;
  categoryId: string;
  categoryName: string;
  amount: number;
  // YYYY-MM-DD
  date: string;
  comment: string | null;
  authorName: string;
  // "14:32" — уже відформатовано сервером
  time: string;
  canDelete: boolean;
  canEdit: boolean;
};

export type ExpensesTodayResponse = {
  groups: PickerGroup[];
  expenses: ExpenseListItem[];
  dayTotal: number;
};

export type NewExpense = {
  categoryId: string;
  amount: number;
  comment?: string;
};
