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
  // Сталий колір розділу, як у статистиці; старий сервер не надсилає
  color?: string;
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
  // Лише на телефоні: запис уже в списку, але сервер ще не відповів
  pending?: boolean;
};

export type ExpensesTodayResponse = {
  groups: PickerGroup[];
  // Скільки витрат у кожній категорії за останні 2 місяці; старий сервер не надсилає
  categoryUses?: Record<string, number>;
  expenses: ExpenseListItem[];
  dayTotal: number;
};

export type NewExpense = {
  categoryId: string;
  amount: number;
  // YYYY-MM-DD; без дати сервер ставить "сьогодні"
  date?: string;
  comment?: string;
};

export type MonthExpenseItem = ExpenseListItem & {
  groupId: string | null;
  icon: string | null;
};

export type MonthDay = {
  // YYYY-MM-DD
  date: string;
  // "понеділок, 7 грудня" — уже відформатовано сервером
  label: string;
  total: number;
  expenses: MonthExpenseItem[];
};

export type MonthExpensesResponse = {
  // YYYY-MM
  month: string;
  monthLabel: string;
  monthTotal: number;
  count: number;
  days: MonthDay[];
  groups: PickerGroup[];
  // Чому місяць лише для перегляду: закритий або змінювати може тільки власник
  readOnly: "closed" | "ownerOnly" | null;
};

export type IncomeEntryRow = {
  id: string;
  title: string;
  // Для переносу перевитрати сума від'ємна
  amount: number;
  // YYYY-MM-DD
  date: string;
  comment: string | null;
  authorName: string;
  canDelete: boolean;
  // Перенос не редагується: суму рахує система
  canEdit: boolean;
  carryover: "surplus" | "deficit" | null;
  // Лише на телефоні: запис уже в списку, але сервер ще не відповів
  pending?: boolean;
};

export type IncomeOverview = {
  entries: IncomeEntryRow[];
  // Лише нові гроші, без переносу залишку
  total: number;
  count: number;
  // Назви з усіх разових і постійних доходів, для підказок
  suggestions: string[];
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

export type RegisterResponse = {
  // pending: приєднався за кодом і чекає підтвердження
  status: "active" | "pending";
};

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

export type PendingMember = {
  id: string;
  displayName: string;
};

export type PendingMembersResponse = {
  members: PendingMember[];
};

// active — прийняти заявку, rejected — відхилити
export type MemberDecision = "active" | "rejected";

export type MemberRole = "owner" | "admin" | "member";

// Відповідь GET /api/v1/me
export type CurrentMember = {
  userId: string;
  familyId: string;
  displayName: string;
  // "preset:cat" або URL фото
  avatar: string | null;
  role: MemberRole;
  status: "active" | "pending" | "rejected";
};

export type AvatarPreset =
  "cat" | "dog" | "bird" | "fish" | "rabbit" | "squirrel" | "turtle";

export type SettingsItem = {
  id: string;
  title: string;
  amount: number;
};

// Стаття поточного місяця: ще й дата, нагадування та позначка «Сплачено»
export type BudgetRow = SettingsItem & {
  // Число місяця 1–31; null — дату вимкнено
  day: number | null;
  remindApp: boolean;
  remindEmail: boolean;
  // YYYY-MM, за який статтю позначено сплаченою
  paidMonth: string | null;
};

export type SettingsMember = {
  id: string;
  displayName: string;
  role: MemberRole;
  status: "active" | "pending" | "rejected";
};

export type SettingsCategory = {
  id: string;
  name: string;
  isHidden: boolean;
  // Є витрати: категорію можна лише приховати
  isUsed: boolean;
};

export type SettingsGroup = {
  id: string;
  name: string;
  icon: string | null;
  isHidden: boolean;
  isUsed: boolean;
  categories: SettingsCategory[];
};

// Відповідь GET /api/v1/settings; розділи порожні, якщо роль їх не бачить
export type SettingsData = {
  inviteCode: string | null;
  income: BudgetRow[];
  fixed: BudgetRow[];
  groups: SettingsGroup[];
  members: SettingsMember[];
  // Лише для глави сім'ї; null, якщо попередній місяць ще не закрито
  previous: {
    // YYYY-MM-DD першого дня попереднього місяця
    startDate: string;
    income: SettingsItem[];
    fixed: SettingsItem[];
  } | null;
};

export type BudgetItemType = "income" | "fixed";

// Рядок статистики: місяць, розділ, категорія чи стаття доходу
export type StatRow = {
  id: string;
  label: string;
  // Підпис під назвою: розділ категорії або "у т. ч. постійні …"
  meta?: string;
  amount: number;
};

export type StatisticsCategoryOption = {
  id: string;
  name: string;
  isHidden: boolean;
};

export type StatisticsGroupOption = {
  id: string;
  name: string;
  // Емодзі розділу; null — без іконки
  icon: string | null;
  isHidden: boolean;
  categories: StatisticsCategoryOption[];
};

export type StatisticsItemOption = {
  id: string;
  title: string;
};

type StatisticsRange = {
  // YYYY-MM-DD
  from: string;
  to: string;
};

// Попередній період для «▲ 12 % до попереднього»: ті самі фільтри, такий самий відрізок часу
export type PeriodComparison = {
  from: string;
  to: string;
  total: number;
  // Суми за id рядка: розділ (витрати) чи стаття (доходи)
  rows: Record<string, number>;
};

export type ExpenseStatistics = {
  query: StatisticsRange;
  total: number;
  count: number;
  // null, якщо період коротший за місяць
  averagePerMonth: number | null;
  months: StatRow[];
  groups: StatRow[];
  categories: StatRow[];
  groupOptions: StatisticsGroupOption[];
  // Постійні витрати для фільтра
  fixedOptions: StatisticsItemOption[];
  // null — період ще не почався; старий сервер поля не має
  comparison?: PeriodComparison | null;
};

export type IncomeStatistics = {
  query: StatisticsRange;
  total: number;
  count: number;
  averagePerMonth: number | null;
  months: StatRow[];
  items: StatRow[];
  // Постійні доходи
  options: StatisticsItemOption[];
  // Разові доходи за назвою
  monthOptions: StatisticsItemOption[];
  comparison?: PeriodComparison | null;
};

// Відповідь GET /api/v1/statistics
export type StatisticsResponse = {
  expenses: ExpenseStatistics;
  income: IncomeStatistics;
};
