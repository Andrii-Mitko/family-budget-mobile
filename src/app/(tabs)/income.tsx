import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AmountField } from "@/components/amount-field";
import { Button } from "@/components/button";
import { DateField } from "@/components/date-field";
import { IncomeRow } from "@/components/income-row";
import { TextField } from "@/components/text-field";
import { colors, radius, screenBackground } from "@/constants/theme";
import { useConfirmDeleteIncome } from "@/hooks/use-confirm-delete-income";
import { useAddIncome, useIncome } from "@/hooks/use-income";
import { useOpenEditor } from "@/hooks/use-open-editor";
import { useMe } from "@/hooks/use-profile";
import { usePullRefresh } from "@/hooks/use-pull-refresh";
import { useToday } from "@/hooks/use-today";
import { parseAmount } from "@/lib/amount";
import { isCarryover } from "@/lib/carryover";
import { getErrorMessage } from "@/lib/errors";
import { formatCurrency, formatDayLabel, shiftMonth } from "@/lib/format";
import { INCOME_COLOR } from "@/lib/group-colors";
import type { IncomeEntryRow } from "@/types/api";
import { useI18n } from "@/i18n";

const MAX_SUGGESTIONS = 6;

type IncomeDay = {
  date: string;
  // Лише нові гроші, без переносу залишку
  total: number;
  entries: IncomeEntryRow[];
};

// Записи вже відсортовані сервером (нові зверху), тому порядок днів зберігається
function groupByDay(entries: IncomeEntryRow[]): IncomeDay[] {
  const days = new Map<string, IncomeDay>();

  for (const entry of entries) {
    const day = days.get(entry.date) ?? {
      date: entry.date,
      total: 0,
      entries: [],
    };

    day.entries.push(entry);

    if (!isCarryover(entry)) {
      day.total += entry.amount;
    }

    days.set(entry.date, day);
  }

  return [...days.values()];
}

export default function IncomeScreen() {
  const { t } = useI18n();

  const { data, error, isPending, refetch } = useIncome();
  const pullRefresh = usePullRefresh(refetch);
  const { data: me } = useMe();
  const addIncome = useAddIncome();
  const confirmDelete = useConfirmDeleteIncome();
  const { openIncome } = useOpenEditor();

  const [title, setTitle] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [comment, setComment] = useState("");
  const today = useToday();
  // null — сьогодні, навіть якщо форму відкрито ще вчора
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const date = pickedDate ?? today;
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Власник бачить залишок серед постійних доходів, решті той екран недоступний
  const entries = (data?.entries ?? []).filter(
    (entry) => me?.role !== "owner" || !isCarryover(entry),
  );

  const query = title.trim().toLowerCase();
  const suggestions = (data?.suggestions ?? [])
    .filter(
      (suggestion) =>
        suggestion.toLowerCase().includes(query) &&
        suggestion.toLowerCase() !== query,
    )
    .slice(0, MAX_SUGGESTIONS);

  const handleAdd = () => {
    const amount = parseAmount(amountInput);

    if (!title.trim()) {
      setFormError(t.income.titleRequired);
      return;
    }

    if (!amount) {
      setFormError(t.common.amountRequired);
      return;
    }

    setFormError(null);

    // Що було введено: повернемо у форму, якщо сервер не прийме
    const draft = { title, amountInput, comment, date };

    addIncome.mutate(
      {
        title: title.trim(),
        amount,
        date,
        comment: comment.trim() || undefined,
      },
      {
        onError: (mutationError) => {
          setTitle(draft.title);
          setAmountInput(draft.amountInput);
          setComment(draft.comment);
          setPickedDate(draft.date);
          setNotice(null);
          setFormError(t.common.notSaved(getErrorMessage(mutationError)));
        },
      },
    );

    // Не чекаємо сервера: дохід уже в списку, форма готова до наступного.
    // Список показує лише поточний місяць, тож про минулий підказуємо окремо
    setNotice(
      date.startsWith(today.slice(0, 7))
        ? null
        : t.income.addedForPrevious(formatDayLabel(date)),
    );
    setTitle("");
    setAmountInput("");
    setComment("");
    setPickedDate(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl {...pullRefresh} tintColor={colors.accent} />
        }
      >
        {isPending && <ActivityIndicator color={colors.accent} />}

        {error && (
          <Text style={styles.error}>
            {t.common.pullToRetry(getErrorMessage(error))}
          </Text>
        )}

        {data && (
          <>
            <View style={styles.card}>
              <AmountField
                value={amountInput}
                onChangeText={setAmountInput}
                tone={INCOME_COLOR}
              />
              <TextField
                style={styles.input}
                tone={INCOME_COLOR}
                placeholder={t.income.titlePlaceholder}
                value={title}
                onChangeText={setTitle}
                maxLength={100}
              />

              {suggestions.length > 0 && (
                <View style={styles.suggestions}>
                  {suggestions.map((suggestion) => (
                    <Pressable
                      key={suggestion}
                      accessibilityRole="button"
                      onPress={() => setTitle(suggestion)}
                      style={styles.suggestion}
                    >
                      <Text style={styles.suggestionText}>{suggestion}</Text>
                    </Pressable>
                  ))}
                </View>
              )}

              <TextField
                style={styles.input}
                tone={INCOME_COLOR}
                placeholder={t.common.commentPlaceholder}
                value={comment}
                onChangeText={setComment}
                maxLength={200}
              />
              <DateField
                value={date}
                onChange={setPickedDate}
                minimumDate={`${shiftMonth(today.slice(0, 7), -1)}-01`}
                maximumDate={today}
              />
            </View>

            {formError && <Text style={styles.error}>{formError}</Text>}
            {notice && <Text style={styles.notice}>{notice}</Text>}

            <Button title={t.income.submit} onPress={handleAdd} />

            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>{t.income.thisMonth}</Text>
              <Text style={styles.summaryText}>
                {t.income.summary(data.count, formatCurrency(data.total))}
              </Text>
            </View>

            {entries.length === 0 ? (
              <Text style={styles.empty}>{t.income.empty}</Text>
            ) : (
              groupByDay(entries).map((day) => (
                <View key={day.date} style={styles.day}>
                  <View style={styles.dayHeader}>
                    <Text style={styles.dayLabel}>
                      {formatDayLabel(day.date)}
                    </Text>
                    <Text style={styles.dayTotal}>
                      {formatCurrency(day.total)}
                    </Text>
                  </View>
                  {day.entries.map((entry) => (
                    <IncomeRow
                      key={entry.id}
                      entry={entry}
                      onPress={
                        entry.canEdit ? () => openIncome(entry) : undefined
                      }
                      onDelete={
                        entry.canDelete ? () => confirmDelete(entry) : undefined
                      }
                    />
                  ))}
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    ...screenBackground,
  },
  container: {
    padding: 20,
    gap: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: 14,
  },
  suggestions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  suggestion: {
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  suggestionText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  notice: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: 8,
  },
  summaryTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  summaryText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    paddingVertical: 12,
  },
  day: {
    gap: 2,
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingTop: 8,
  },
  dayLabel: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  dayTotal: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});
