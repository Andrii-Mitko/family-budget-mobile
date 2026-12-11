import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Button } from "@/components/button";
import { DateField } from "@/components/date-field";
import { IncomeRow } from "@/components/income-row";
import { colors, radius } from "@/constants/theme";
import { useAddIncome, useDeleteIncome, useIncome } from "@/hooks/use-income";
import { useOpenEditor } from "@/hooks/use-open-editor";
import { parseAmount } from "@/lib/amount";
import { getErrorMessage } from "@/lib/errors";
import {
  formatCurrency,
  formatDayLabel,
  getCurrentMonth,
  getTodayIso,
  shiftMonth,
} from "@/lib/format";
import type { IncomeEntryRow } from "@/types/api";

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

    if (!entry.carryover) {
      day.total += entry.amount;
    }

    days.set(entry.date, day);
  }

  return [...days.values()];
}

export default function IncomeScreen() {
  const { data, error, isPending, isRefetching, refetch } = useIncome();
  const addIncome = useAddIncome();
  const deleteIncome = useDeleteIncome();
  const { openIncome } = useOpenEditor();

  const [title, setTitle] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [comment, setComment] = useState("");
  const [date, setDate] = useState(getTodayIso);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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
      setFormError("Вкажіть назву доходу");
      return;
    }

    if (!amount) {
      setFormError("Вкажіть суму більшу за нуль");
      return;
    }

    setFormError(null);
    setNotice(null);

    addIncome.mutate(
      {
        title: title.trim(),
        amount,
        date,
        comment: comment.trim() || undefined,
      },
      {
        onSuccess: () => {
          // Список показує лише поточний місяць, тож дохід за минулий у ньому не з'явиться
          if (!date.startsWith(getCurrentMonth())) {
            setNotice(`Додано на ${formatDayLabel(date)} (минулий місяць).`);
          }

          setTitle("");
          setAmountInput("");
          setComment("");
          setDate(getTodayIso());
        },
        onError: (mutationError) =>
          setFormError(getErrorMessage(mutationError)),
      },
    );
  };

  const confirmDelete = (entry: IncomeEntryRow) => {
    Alert.alert(
      "Видалити дохід?",
      `${entry.title}: ${formatCurrency(entry.amount)}. Цю дію не можна скасувати.`,
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Видалити",
          style: "destructive",
          onPress: () =>
            deleteIncome.mutate(entry.id, {
              onError: (mutationError) =>
                Alert.alert(
                  "Не вдалося видалити",
                  getErrorMessage(mutationError),
                ),
            }),
        },
      ],
    );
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
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.accent}
          />
        }
      >
        {isPending && <ActivityIndicator color={colors.accent} />}

        {error && (
          <Text style={styles.error}>
            {getErrorMessage(error)}. Потягніть екран вниз, щоб повторити.
          </Text>
        )}

        {data && (
          <>
            <View style={styles.card}>
              <TextInput
                style={styles.amountInput}
                placeholder="0 ₴"
                placeholderTextColor={colors.textMuted}
                value={amountInput}
                onChangeText={setAmountInput}
                keyboardType="decimal-pad"
                accessibilityLabel="Сума, гривень"
              />
              <TextInput
                style={styles.input}
                placeholder="Назва, наприклад: зарплата"
                placeholderTextColor={colors.textMuted}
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

              <TextInput
                style={styles.input}
                placeholder="Коментар (необов’язково)"
                placeholderTextColor={colors.textMuted}
                value={comment}
                onChangeText={setComment}
                maxLength={200}
              />
              <DateField
                value={date}
                onChange={setDate}
                minimumDate={`${shiftMonth(getCurrentMonth(), -1)}-01`}
                maximumDate={getTodayIso()}
              />
            </View>

            {formError && <Text style={styles.error}>{formError}</Text>}
            {notice && <Text style={styles.notice}>{notice}</Text>}

            <Button
              title="Додати дохід"
              onPress={handleAdd}
              loading={addIncome.isPending}
            />

            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>Цей місяць</Text>
              <Text style={styles.summaryText}>
                Записів: {data.count} · Разом: {formatCurrency(data.total)}
              </Text>
            </View>

            {data.entries.length === 0 ? (
              <Text style={styles.empty}>Цього місяця доходів ще немає</Text>
            ) : (
              groupByDay(data.entries).map((day) => (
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
    backgroundColor: colors.background,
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
  amountInput: {
    color: colors.text,
    fontSize: 40,
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 8,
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
