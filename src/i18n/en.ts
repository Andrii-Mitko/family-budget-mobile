import type { Messages } from "@/i18n/uk";

// English texts. The structure comes from uk.ts, so a missing key is a type error
export const en: Messages = {
  common: {
    cancel: "Cancel",
    delete: "Delete",
    save: "Save",
    hide: "Hide",
    restore: "Restore",
    failed: "Something went wrong",
    deleteFailed: "Could not delete",
    cannotUndo: "This can’t be undone.",
    amountLabel: "Amount, UAH",
    commentPlaceholder: "Comment (optional)",
    amountRequired: "Enter an amount greater than zero",
    nameRequired: "Enter a name",
    opensEditor: "Opens the editor",
    none: "None",
    date: "Date",
    change: "Change",
    close: "Close",
    expand: "Expand",
    collapse: "Collapse",
    pullToRetry: (message: string) => `${message}. Pull down to try again.`,
    records: (count: number) => `Entries: ${count}`,
    total: (amount: string) => `Total: ${amount}`,
    roles: {
      owner: "Owner",
      admin: "Manager",
      member: "Member",
    },
  },

  errors: {
    validation: "Check the entered data",
    futureDate: "The date can’t be in the future",
    closed: "This month is closed and can only be viewed",
    ownerOnly: "Only the family owner can change the previous month",
    notAuthor: "You don’t have permission for this",
    categoryNotFound: "Category not found",
    expenseNotFound: "Expense not found",
    incomeNotFound: "Income not found",
    carryoverReadonly: "A balance carryover can’t be edited, only deleted",
    tooManyRequests: "Too many attempts. Try again later",
    invalidInviteCode: "Invalid family code",
    signUpFailed: "Couldn’t sign up. This email may already be in use",
    pending:
      "Your request hasn’t been approved yet. Wait until a family manager accepts it",
    unauthorized: "Your session has ended. Please sign in again",
    forbidden: "You don’t have permission for this",
    notFound: "Record not found. It may have been changed on the website",
    memberNotFound: "This request has already been reviewed or doesn’t exist",
    invalidPassword: "Wrong password",
    invalidImage: "The file isn’t a JPG, PNG or WebP image",
    fileTooLarge: "The file is larger than 4 MB",
    groupExists: "This section already exists",
    categoryExists: "This category already exists",
    groupNotFound: "Section not found. It may have been hidden",
    unknown: "Something went wrong. Please try again",
    network: "Can’t reach the server. Check your internet connection",
    invalidCredentials: "Wrong email or password",
  },

  screens: {
    profile: "Profile",
    settings: "Members & invitations",
    budget: "Recurring income & expenses",
    statistics: "Statistics",
    categories: "Sections & categories",
    previousMonth: "Previous month",
    guide: "Guide",
    editExpense: "Edit expense",
    editIncome: "Edit income",
    requests: "Join requests",
    deleteAccount: "Deletion",
  },

  tabs: {
    home: "Home",
    expenses: "Expenses",
    expensesHeader: "Add expenses",
    income: "Income",
    incomeHeader: "Add income",
    month: "Month",
    monthHeader: "Expenses this month",
    menu: "Menu",
  },

  login: {
    title: "Sign in",
    email: "Email",
    password: "Password",
    required: "Enter your email and password",
    submit: "Sign in",
    forgot: "Forgot password?",
    noAccount: "No account? ",
    register: "Sign up",
  },

  register: {
    title: "Sign up",
    create: "Create a family",
    join: "Join",
    createHint: "You’ll be the family owner and can invite others with a code.",
    joinHint:
      "Enter the code from the family owner. After signing up, a manager has to approve your request.",
    familyName: "Family name, e.g. Smiths",
    familyNameRequired: "Enter the family name",
    inviteCode: "Family code, 8 characters",
    inviteCodeRequired: "Enter the family code",
    displayName: "Your name",
    displayNameRequired: "Enter your name",
    email: "Email",
    emailRequired: "Enter your email",
    password: "Password, at least 8 characters",
    passwordTooShort: (min: number) => `At least ${min} characters`,
    submit: "Sign up",
    agreeStart: "By creating an account, you agree to the ",
    terms: "Terms of Use",
    and: " and ",
    privacy: "Privacy Policy",
    haveAccount: "Already have an account? ",
    login: "Sign in",
  },

  home: {
    greeting: (name: string) => `Hi, ${name} 👋`,
    pendingTitle: "Waiting for approval",
    pendingText:
      "A family manager has to approve your request. Pull down to check again.",
    loadFailedTitle: "Couldn’t load data",
    loadFailedText: "Check your connection and pull down.",
    switchHint: "Switches between today’s limit and what’s left this month",
    dailyLimit: "Today’s limit",
    remainingUntil: (date: string) => `Left until ${date}`,
    remainingText: (amount: string, date: string) =>
      `${amount} left until ${date}`,
    limitText: (amount: string) => `Today’s limit: ${amount}`,
    newRequests: (count: number) => `New join requests: ${count}`,
    tapToView: "Tap to view",
    addExpense: "Add expense",
    addExpenseHint: "Amount and category — a few seconds",
    addIncome: "Add income",
    addIncomeHint: "Side job, bonus, gift",
    statistics: "Statistics",
    statisticsHint: "Where the money goes over a month, half a year, a year",
  },

  expenses: {
    categoryRequired: "Choose a category",
    addedFor: (day: string) =>
      `Added for ${day}. You’ll see it in the “Month” tab.`,
    submit: "Add expense",
    today: "Today",
    empty: "No expenses yet",
    noCategories:
      "No categories yet. Add them in “Menu” → “Sections & categories”.",
    hiddenCategory: (name: string) =>
      `Current: ${name} (category hidden). Keep it or choose another.`,
    deleteTitle: "Delete expense?",
    deleteMessage: (category: string, amount: string) =>
      `${category}: ${amount}. This can’t be undone.`,
    deleteLabel: (category: string) => `Delete expense ${category}`,
  },

  income: {
    titleRequired: "Enter an income name",
    addedForPrevious: (day: string) => `Added for ${day} (previous month).`,
    deleteTitle: "Delete income?",
    deleteMessage: (title: string, amount: string) =>
      `${title}: ${amount}. This can’t be undone.`,
    deleteLabel: (title: string) => `Delete income ${title}`,
    titlePlaceholder: "Name, e.g. salary",
    titleShort: "Name",
    submit: "Add income",
    thisMonth: "This month",
    summary: (count: number, total: string) =>
      `Entries: ${count} · Total: ${total}`,
    empty: "No income this month yet",
    carryover: {
      surplus: "Balance from last month",
      deficit: "Overspend from last month",
    },
    automatic: "Automatic",
  },

  month: {
    closed: "Month closed — view only",
    ownerOnly: "Only the family owner can change the previous month",
    previous: "Previous month",
    next: "Next month",
    empty: "No expenses this month yet",
  },

  menu: {
    version: (runtime: string) => `Version ${runtime} · built-in`,
    versionUpdated: (runtime: string, date: string) =>
      `Version ${runtime} · update from ${date}`,
    exportFailed: "Couldn’t export data",
    budget: "Recurring income & expenses",
    budgetHint: "Salary, advance, rent, loan",
    categories: "Sections & categories",
    categoriesHint: "Car, Groceries, Health…",
    previousMonth: "Previous month",
    previousMonthHint: "Fix recurring items, the balance is recalculated",
    members: "Members & invitations",
    membersHint: "Requests, roles, invite code",
    export: "Export data",
    exportOwner: "All family data to a CSV file for Excel",
    exportAdmin: "All family expenses to a CSV file for Excel",
    exportMember: "Your expenses to a CSV file for Excel",
    guide: "Guide",
    guideHint: "How to use the app",
    logout: "Sign out",
  },

  profile: {
    photoFailed: "Couldn’t upload the photo",
    avatarFailed: "Couldn’t change the avatar",
    removeAvatarFailed: "Couldn’t remove the avatar",
    avatar: "Avatar",
    uploadPhoto: "Upload photo",
    removeAvatar: "Remove avatar",
    name: "Name",
    nameRequired: "Enter your name",
    nameSaved: "Name saved",
    saveName: "Save name",
    language: "Language",
    languageHint: "The app language. The website has its own language switch.",
    deleteFamily: "Delete family",
    deleteAccount: "Delete account",
    avatars: {
      cat: "Cat",
      dog: "Dog",
      bird: "Bird",
      fish: "Fish",
      rabbit: "Rabbit",
      squirrel: "Squirrel",
      turtle: "Turtle",
    },
  },

  deleteAccount: {
    ownerWarning:
      "You’re the owner, so the whole family will be deleted: all expenses, income, history and every member’s account. This can’t be undone.",
    memberWarning:
      "Your account and profile will be deleted forever. Your expenses stay in the family without your name.",
    passwordRequired: "Enter your password to confirm",
    exportHint:
      "Before deleting, you can save your data: “Menu” → “Export data”.",
    passwordPlaceholder: "Enter your password to confirm",
    forever: (title: string) => `${title} forever`,
  },

  settings: {
    shareMessage: (code: string) =>
      `Code to join our family in Family Budget: ${code}`,
    regenerateTitle: "Generate a new code?",
    regenerateMessage:
      "The old code stops working right away. Anyone who hasn’t joined yet will need the new one.",
    regenerate: "Generate",
    roleFailed: "Couldn’t change the role",
    newRequests: (count: number) => `New join requests: ${count}`,
    view: "View ›",
    members: "Members",
    revokeAdmin: "Revoke rights",
    makeAdmin: "Make manager",
    invite: "Family invitation",
    inviteHint:
      "Give the code to the person who should join. After they sign up, approve their request.",
    share: "Share code",
    generating: "Generating…",
    regenerateButton: "Generate a new code",
  },

  requests: {
    acceptFailed: "Couldn’t accept",
    rejectTitle: "Reject request?",
    reject: "Reject",
    rejectFailed: "Couldn’t reject",
    hint: "These people joined with your family code. Once approved, they’ll see the budget and can add expenses.",
    empty: "No new requests",
    accept: "Accept",
  },

  budget: {
    income: "Recurring income",
    incomeHint: (total: string) =>
      `Total: ${total}. For example: salary, advance.`,
    addIncome: "+ Add income",
    fixed: "Recurring expenses",
    fixedHint: (total: string) => `Total: ${total}. For example: rent, loan.`,
    addFixed: "+ Add expense",
  },

  budgetItem: {
    titles: {
      add: { income: "New recurring income", fixed: "New recurring expense" },
      edit: { income: "Recurring income", fixed: "Recurring expense" },
      previous: {
        income: "Last month’s income",
        fixed: "Last month’s expense",
      },
    },
    placeholders: {
      income: "Name, e.g. salary",
      fixed: "Name, e.g. rent",
    },
    deleteTitle: "Delete item?",
    deleteMessage:
      "Past months keep its amount, it disappears from the current one.",
    previousHint:
      "This only changes the previous month. The balance carried over to the current one is recalculated automatically.",
  },

  previousMonth: {
    notClosed:
      "The previous month isn’t closed yet, so there’s nothing to fix.",
    hint: (month: string) =>
      `Here you can fix recurring income and expenses for ${month}. The balance carried over to the current month is recalculated automatically.`,
    income: "Income",
    fixed: "Recurring expenses",
  },

  categories: {
    restoreFailed: "Couldn’t restore",
    newGroup: "New section",
    hint: "Tap a section or category to edit it. Anything that already has expenses can only be hidden: history and statistics are kept.",
    empty: "No sections yet.",
    addCategory: "+ Add category",
  },

  groupForm: {
    title: "Section",
    newTitle: "New section",
    hideTitle: "Hide section?",
    deleteTitle: "Delete section?",
    hideMessage:
      "This section has expenses, so it will be hidden together with its used categories. The other categories will be deleted. You can restore the section from this screen.",
    deleteMessage: "The section and all its categories will be deleted.",
    namePlaceholder: "Name, e.g. Groceries",
    icon: "Icon",
    noIcon: "No icon",
    hideButton: "Hide section",
    deleteButton: "Delete section",
  },

  categoryForm: {
    title: "Category",
    newTitle: "New category",
    hideTitle: "Hide category?",
    deleteTitle: "Delete category?",
    hideMessage:
      "This category has expenses, so it will only be hidden from the list. History and statistics are kept.",
    deleteMessage: "The category will be deleted.",
    group: (name: string) => `Section: ${name}`,
    namePlaceholder: "Name, e.g. Fuel",
    hideButton: "Hide category",
    deleteButton: "Delete category",
  },

  statistics: {
    expenses: "💸 Expenses",
    income: "💰 Income",
    spent: "Spent",
    received: "Received",
    filtered: " (filtered)",
    records: (count: number) => `entries: ${count}`,
    average: (amount: string) => `On average ${amount} per month`,
    incomeShort: "Income",
    expensesShort: "Expenses",
    balance: "Balance",
    overspend: "Overspend",
    expenseFilter: "Sections & categories",
    incomeFilter: "Income items",
    emptyExpenses: "No expenses in this period.",
    emptyIncome: "No income in this period.",
    whereMoneyWent: "Where the money went",
    whereMoneyCame: "Where the money came from",
    tapGroup: "Tap a section to see its categories",
    byMonth: "By month",
    uncategorized: "Uncategorized",
    fixedExpenses: "🔁 Recurring expenses",
    periods: {
      month: "Month",
      quarter: "3 mo.",
      halfYear: "6 months",
      year: "Year",
      custom: "Custom dates",
    },
    previousPeriod: "Previous period",
    nextPeriod: "Next period",
    from: "From",
    to: "To",
    averageLine: (amount: string) => `Line — monthly average: ${amount}`,
    months: [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ],
    monthsShort: [
      "jan",
      "feb",
      "mar",
      "apr",
      "may",
      "jun",
      "jul",
      "aug",
      "sep",
      "oct",
      "nov",
      "dec",
    ],
  },

  filters: {
    reset: "Reset",
    show: (count: number) => `Show (${count})`,
    showAll: "Show all",
    expenseTitle: "What to count",
    expenseHint:
      "Check a whole section or tap ▾ to choose individual categories. Nothing selected — all expenses are counted.",
    selectedOf: (selected: number, total: number) => `${selected} of ${total}`,
    fixedExpenses: "🔁 Recurring expenses",
    incomeTitle: "Which income to count",
    incomeHint: "Nothing selected — all income is counted.",
    fixedIncome: "🔁 Recurring",
    oneTimeIncome: "💰 One-time",
  },

  exportDialog: "Export data",

  guide: {
    lead: "A short guide from signing up to everyday tracking. Read the sections in order or pick what you need.",
    sections: [
      {
        title: "Getting started",
        intro:
          "Family Budget is a shared budget for the whole family. You sign in with your email and password.",
        steps: [
          "On the sign-up screen, choose “Create a family” — you’ll become its owner.",
          "If the family already exists, choose “Join” and enter the code from the owner or a manager.",
          "After joining with a code, wait for approval: a manager has to accept your request.",
          "Forgot your password? Tap “Forgot password?” on the sign-in screen and you’ll get an email.",
        ],
      },
      {
        title: "Add an expense",
        intro:
          "The main thing in the app is recording expenses. It takes a few seconds.",
        steps: [
          "Open the “Expenses” tab or tap “Add expense” on the home screen.",
          "Enter the amount and choose a category. Change the date or add a comment if needed.",
          "Below you’ll see today’s expenses and their total.",
          "Tap an expense to change the amount, date or category, or tap ✕ to delete it.",
        ],
      },
      {
        title: "Income",
        intro: "One-time income this month: a side job, a gift, a bonus.",
        steps: [
          "Open the “Income” tab and enter the amount and a name. Suggestions offer names you’ve used before.",
          "Income can be recorded for any day of the current or previous month.",
          "Tap an income entry to change it. The balance carried over from last month is calculated automatically.",
        ],
      },
      {
        title: "Monthly expenses",
        intro: "All entries for the month, grouped by day.",
        steps: [
          "Open the “Month” tab. Use the arrows to switch months.",
          "At the top you’ll see the total and number of entries, below — expenses by day.",
          "A closed month can only be viewed.",
        ],
      },
      {
        title: "Statistics",
        intro: "Where the money goes and how much comes in, for any period.",
        steps: [
          "Tap “Statistics” on the home screen. Switch between “Expenses” and “Income” at the top.",
          "Choose a month, 3 months, 6 months or a year and use the arrows to go back in time. Or set your own dates.",
          "“Sections & categories” opens the filter: check a whole section or tap ▾ and choose individual categories. Your choice shows as tags, ✕ removes one.",
          "Below is where the money went: a share bar and a list of sections. Tap a section to see its categories. Then come the monthly columns.",
        ],
      },
      {
        title: "Recurring income & expenses",
        intro:
          "The owner manages this data. The budget period always starts on the 1st of the month.",
        steps: [
          "“Menu” → “Recurring income & expenses”: add salary, advance, rent, loan.",
          "They carry over to each new month automatically and can be changed.",
          "“Menu” → “Previous month”: fix last month’s amounts, the balance is recalculated automatically.",
          "The home screen shows today’s limit, and the ⇄ button shows what’s left until the end of the month.",
        ],
      },
      {
        title: "Sections & categories",
        intro:
          "The owner and managers set up what expenses can be recorded under.",
        steps: [
          "“Menu” → “Sections & categories”: “New section” with an icon, then “+ Add category” inside it.",
          "Tap a section or category to rename or delete it.",
          "Anything that already has expenses is only hidden: history and statistics are kept. “Restore” brings it back.",
        ],
      },
      {
        title: "Members & invitations",
        intro:
          "The owner and managers manage the family. Members add expenses and income.",
        steps: [
          "“Menu” → “Members & invitations”: tap “Share code” and send it to the person.",
          "New requests appear on the home screen and in the menu with a counter. Open them and tap “Accept” or “Reject”.",
          "If the code got into the wrong hands, the owner can generate a new one.",
          "The owner can make someone a manager or revoke those rights.",
        ],
      },
      {
        title: "Profile",
        intro: "Each member’s personal settings.",
        steps: [
          "In “Menu”, tap your card at the top.",
          "Pick a ready-made avatar or upload a photo, change your name.",
          "The app language is switched there too: Ukrainian or English.",
          "“Menu” → “Export data” saves data to a CSV file for Excel or Google Sheets.",
          "You can delete your account in the profile. If you’re the owner, the whole family is deleted.",
        ],
      },
      {
        title: "App updates",
        intro: "New features arrive automatically.",
        steps: [
          "The app checks for updates on launch and downloads them in the background.",
          "To turn on the new version, close the app completely and open it again.",
        ],
      },
    ],
  },
};
