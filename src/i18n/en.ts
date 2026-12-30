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
    saving: "Saving…",
    notSaved: (message: string) => `Not saved: ${message}`,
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
    invalidResponse:
      "The server has been updated, but the app hasn’t yet. Close it completely and open it again",
    invalidCredentials: "Wrong email or password",
    emailNotVerified:
      "Your email isn’t confirmed yet. We’ve sent a new email — open the link in it",
  },

  errorScreen: {
    title: "Something went wrong",
    text: "This screen crashed. Try again, and if that doesn’t help, restart the app.",
    retry: "Try again",
  },

  notFound: {
    title: "Screen not found",
    text: "The link may be outdated.",
    home: "Go home",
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
    withPassword: "Sign in with password",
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
    checkEmailTitle: "Check your email",
    checkEmailText: (email: string) =>
      `We’ve sent an email to ${email}. Open the link in it, then sign in. Can’t find it? Check your Spam folder.`,
    toLogin: "Go to sign in",
  },

  home: {
    greeting: (name: string) => `Hi, ${name}`,
    pendingTitle: "Waiting for approval",
    pendingText:
      "A family manager has to approve your request. Pull down to check again.",
    loadFailedTitle: "Couldn’t load data",
    loadFailedText: "Check your connection and pull down.",
    switchHint: "Switches between today’s amount and what’s left this month",
    leftToday: "Left for today",
    norm: (norm: string) => `Daily budget ${norm}`,
    spent: (spent: string) => `Spent ${spent}`,
    tomorrowNorm: (norm: string) => `Tomorrow’s budget ${norm}`,
    overspent: "Over budget",
    spentToday: (spent: string) => `Spent today: ${spent}`,
    remainingUntil: (date: string) => `Left until ${date}`,
    leftTodayText: (amount: string) => `Left for today: ${amount}`,
    newRequests: (count: number) => `New join requests: ${count}`,
    tapToView: "Tap to view",
    addExpense: "Add expense",
    addExpenseHint: "Amount and category — a few seconds",
    addIncome: "Add income",
    addIncomeHint: "Side job, bonus, gift",
    statistics: "Statistics",
    statisticsHint: "Where the money goes over a month, half a year, a year",
    newYear: {
      title: (year: number) => `Until New Year ${year}`,
      days: (count: number) => (count === 1 ? "day" : "days"),
      hours: (count: number) => (count === 1 ? "hour" : "hours"),
      minutes: (count: number) => (count === 1 ? "minute" : "minutes"),
      seconds: (count: number) => (count === 1 ? "second" : "seconds"),
      greeting: (year: number) => `Happy New Year ${year}!`,
      wish: "Peace, health and prosperity to your family",
    },
  },

  expenses: {
    added: "Added",
    saved: "Saved",
    pickGroup: "Choose a section",
    changeCategory: "Change category",
    moreCategories: (count: number) => `${count}\u00a0more`,
    addedFor: (day: string) =>
      `Added for ${day}. You’ll see it in the “Month” tab.`,
    submit: "Add expense",
    today: "Today",
    empty: "No expenses yet",
    noCategories:
      "No categories yet. Add them in “Menu” → “Sections & categories”.",
    groupMissing:
      "This section no longer exists. Go back and pick another one.",
    categoryMissing:
      "This category no longer exists or has been hidden. Go back and pick another one.",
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
    testReportSent: "Test crash report sent",
    testReportOff: "Crash reports are off",
  },

  biometric: {
    loginButton: "Sign in with fingerprint",
    loginPrompt: "Sign in to Family Budget",
    enablePrompt: "Confirm your fingerprint to turn this on",
    offerTitle: "Sign in with fingerprint?",
    offerText:
      "Next time you can sign in with your fingerprint. The password is not stored on the phone.",
    offerYes: "Turn on",
    offerNo: "Not now",
    enabled: "Fingerprint sign-in is on",
    enableFailed:
      "Couldn’t turn on fingerprint sign-in. Try again in your profile.",
    failed:
      "Couldn’t check your fingerprint. Try again or sign in with your password.",
    invalidated:
      "The fingerprints on this phone have changed. Sign in with your password, then you can turn fingerprint sign-in on again.",
    revoked:
      "Fingerprint sign-in no longer works: the password was changed or it expired. Sign in with your password, then you can turn it on again.",
    profileTitle: "Fingerprint sign-in",
    profileOn: (email: string) => `On for ${email}.`,
    profileOff: "Off. The password is not stored on the phone.",
    enable: "Turn on",
    disable: "Turn off",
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
    deleteAccounts: "Delete accounts",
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
    ownerTitle: "The whole family will be deleted",
    memberTitle: "Your account will be deleted",
    ownerItems: [
      "all expenses and income, for all time",
      "recurring income and expenses, sections and categories",
      "statistics and the history of every month",
      "the accounts of all family members — they won’t be able to sign in",
    ],
    memberItems: [
      "your account, name, avatar and photo",
      "access to the family budget in the app and on the website",
    ],
    memberKeeps: "Your expenses stay in the family, but without your name.",
    irreversible: "The data can’t be recovered — not by you, not by us.",
    exportTitle: "Save your data first",
    exportHint: "The CSV file opens in Excel or Google Sheets.",
    exportButton: "Download CSV",
    exportFailed: "Couldn’t export data",
    understandStep: "1. Confirm you understand the consequences",
    understand: "I understand that all data will be deleted forever",
    wordStep: (word: string) => `2. Type the word ${word}`,
    confirmWord: "DELETE",
    wordMismatch: (word: string) => `Type ${word} in capital letters`,
    passwordStep: "3. Enter your account password",
    passwordPlaceholder: "Password",
    passwordRequired: "Enter your password",
    disabledHint: "The button becomes active after all three steps.",
    forever: (title: string) => `${title} forever`,
    finalOwner:
      "The family, all its data and every member’s account will be deleted right now. This can’t be undone.",
    finalMember:
      "Your account will be deleted right now. This can’t be undone.",
    chooseTitle: "What to delete?",
    modeFamily: "My whole family",
    modeFamilyHint: "Your account, every member’s account and all data",
    modeSelf: "My account",
    modeSelfHint: "Your expenses stay in the family without your name",
    modeOther: "A member’s account",
    modeOtherHintOwner: "Choose who to delete. The family data stays",
    modeOtherHintAdmin:
      "Only family members, not managers. The family data stays",
    chooseMember: "Who to delete?",
    chooseMemberFirst: "First choose who to delete",
    noMembers: "There’s no one you can delete.",
    statusPending: "request",
    statusRejected: "rejected",
    otherTitle: (name: string) => `${name}’s account will be deleted`,
    otherItems: (name: string) => [
      `${name} won’t be able to sign in to the app or the website`,
      "this person’s name, avatar and photo",
    ],
    otherKeeps:
      "Expenses and income added by this person stay in the family without a name.",
    otherButton: (name: string) => `Delete ${name}’s account`,
    otherFinalTitle: (name: string) => `Delete ${name}’s account?`,
    otherFinal: (name: string) =>
      `${name} won’t be able to sign in. This can’t be undone.`,
    otherDeleted: (name: string) => `${name}’s account has been deleted`,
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
    paid: { income: "Received", fixed: "Paid" },
    unpaid: { income: "Not received yet", fixed: "Not paid yet" },
    markPaid: {
      income: (title: string) => `Mark as received: ${title}`,
      fixed: (title: string) => `Mark as paid: ${title}`,
    },
    reminderOn: "Reminder is on",
  },

  schedule: {
    day: "Day of the month",
    remindTitle: "Remind at 12:00",
    remindApp: "In the app",
    remindEmail: "By email",
    hint: (paid: string) =>
      `The date repeats every month. In a shorter month it falls on the last day. No reminder is sent once it is marked “${paid}”.`,
    deniedTitle: "Notifications are off",
    deniedText:
      "To get reminders, allow notifications for Family Budget in your phone settings.",
    openSettings: "Settings",
  },

  reminders: {
    channel: "Payment reminders",
    fixed: "Due today",
    income: "Expected today",
    many: (count: number) => `Payments and income today: ${count}`,
    single: "Tap to open recurring income and expenses",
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
    hint: (month: string) =>
      `Here you can fix everything for ${month}: recurring items, one-off income and expenses. The balance carried over to the current month is recalculated automatically.`,
    income: "Recurring income",
    fixed: "Recurring expenses",
    oneOff: "One-off income",
    expenses: "Expenses",
    total: (amount: string) => `Total: ${amount}`,
    addHint:
      "To add an entry for last month, pick its date in the form on the Expenses or Income tab.",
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
    expenses: "Expenses",
    income: "Income",
    spent: "Spent",
    received: "Received",
    filtered: " (filtered)",
    records: (count: number) => `entries: ${count}`,
    compare: {
      up: (percent: number) => `▲ ${percent}%`,
      down: (percent: number) => `▼ ${percent}%`,
      same: "no change",
      text: (range: string, amount: string) =>
        `vs the previous period: ${range} — ${amount}`,
      rowNew: "new",
    },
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
    fixedExpenses: "Recurring expenses",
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
    fixedExpenses: "Recurring expenses",
    incomeTitle: "Which income to count",
    incomeHint: "Nothing selected — all income is counted.",
    fixedIncome: "Recurring",
    oneTimeIncome: "One-time",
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
          "Tap an income entry to change it.",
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
          "In an item you can turn on Date and a 12:00 reminder: in the app, by email, or both. The round mark on the left means Paid or Received this month.",
          "They carry over to each new month automatically and can be changed.",
          "The money left over carries over too: a “Balance from …” row with the name of the previous month appears among fixed income. Each month it is replaced with a new one.",
          "“Menu” → “Previous month”: fix last month’s amounts, the balance is recalculated automatically.",
          "The home screen shows how much you can still spend today. The daily budget is this morning’s balance divided by the days left in the month. The ⇄ button shows what’s left until the end of the month.",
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
