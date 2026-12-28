import type { z } from "zod";
import type {
  budgetRowSchema,
  currentMemberSchema,
  expenseListItemSchema,
  expensesTodaySchema,
  expenseStatisticsSchema,
  homeSchema,
  incomeEntrySchema,
  incomeOverviewSchema,
  incomeStatisticsSchema,
  memberRoleSchema,
  monthExpensesSchema,
  pendingMemberSchema,
  pendingMembersSchema,
  pickerGroupSchema,
  settingsCategorySchema,
  settingsGroupSchema,
  settingsItemSchema,
  settingsMemberSchema,
  settingsSchema,
  statisticsGroupOptionSchema,
  statisticsItemOptionSchema,
  statisticsSchema,
  statRowSchema,
} from "@/lib/api-schema";

/* ---------- Відповіді /api/v1: форму описує lib/api-schema ---------- */

export type HomeResponse = z.infer<typeof homeSchema>;

export type PickerGroup = z.infer<typeof pickerGroupSchema>;

// Лише на телефоні: запис уже в списку, але сервер ще не відповів
type Pending = { pending?: boolean };

export type ExpenseListItem = z.infer<typeof expenseListItemSchema> & Pending;

export type ExpensesTodayResponse = Omit<
  z.infer<typeof expensesTodaySchema>,
  "expenses"
> & { expenses: ExpenseListItem[] };

export type MonthExpensesResponse = z.infer<typeof monthExpensesSchema>;

export type IncomeEntryRow = z.infer<typeof incomeEntrySchema> & Pending;

export type IncomeOverview = Omit<
  z.infer<typeof incomeOverviewSchema>,
  "entries"
> & { entries: IncomeEntryRow[] };

export type PendingMember = z.infer<typeof pendingMemberSchema>;

export type PendingMembersResponse = z.infer<typeof pendingMembersSchema>;

export type MemberRole = z.infer<typeof memberRoleSchema>;

export type CurrentMember = z.infer<typeof currentMemberSchema>;

export type SettingsItem = z.infer<typeof settingsItemSchema>;

export type BudgetRow = z.infer<typeof budgetRowSchema>;

export type SettingsMember = z.infer<typeof settingsMemberSchema>;

export type SettingsCategory = z.infer<typeof settingsCategorySchema>;

export type SettingsGroup = z.infer<typeof settingsGroupSchema>;

export type SettingsData = z.infer<typeof settingsSchema>;

export type StatRow = z.infer<typeof statRowSchema>;

export type StatisticsGroupOption = z.infer<typeof statisticsGroupOptionSchema>;

export type StatisticsItemOption = z.infer<typeof statisticsItemOptionSchema>;

export type ExpenseStatistics = z.infer<typeof expenseStatisticsSchema>;

export type IncomeStatistics = z.infer<typeof incomeStatisticsSchema>;

export type StatisticsResponse = z.infer<typeof statisticsSchema>;

/* ---------- Помилки й тіла запитів ---------- */

export type ApiErrorBody = {
  code: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type NewExpense = {
  categoryId: string;
  amount: number;
  // YYYY-MM-DD; без дати сервер ставить "сьогодні"
  date?: string;
  comment?: string;
};

export type NewIncome = {
  title: string;
  amount: number;
  // YYYY-MM-DD; без дати сервер ставить "сьогодні"
  date?: string;
  comment?: string;
};

type RegisterAccount = {
  displayName: string;
  email: string;
  password: string;
};

// Тіло POST /api/v1/register: створити сім'ю або приєднатися за кодом
export type RegisterBody =
  | (RegisterAccount & { mode: "create"; familyName: string })
  | (RegisterAccount & { mode: "join"; inviteCode: string });

export type ExpenseUpdate = {
  categoryId: string;
  amount: number;
  // YYYY-MM-DD
  date: string;
  // Без коментаря сервер його прибирає
  comment?: string;
};

export type IncomeUpdate = {
  title: string;
  amount: number;
  // YYYY-MM-DD
  date: string;
  comment?: string;
};

// active — прийняти заявку, rejected — відхилити
export type MemberDecision = "active" | "rejected";

export type AvatarPreset =
  "cat" | "dog" | "bird" | "fish" | "rabbit" | "squirrel" | "turtle";

export type BudgetItemType = "income" | "fixed";
