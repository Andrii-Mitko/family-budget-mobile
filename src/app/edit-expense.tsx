import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { usePreventRemove } from "expo-router/react-navigation";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AmountField } from "@/components/amount-field";
import { Button } from "@/components/button";
import { CategoryGrid } from "@/components/category-grid";
import { DateField } from "@/components/date-field";
import { GroupGrid } from "@/components/group-grid";
import { GroupIcon } from "@/components/group-icon";
import { TextField } from "@/components/text-field";
import { showToast } from "@/components/toast";
import { colors, radius, screenBackground } from "@/constants/theme";
import {
  useDeleteExpense,
  useTodayExpenses,
  useUpdateExpense,
} from "@/hooks/use-expenses";
import { useI18n } from "@/i18n";
import { parseAmount } from "@/lib/amount";
import { ApiRequestError } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import {
  findCategory,
  getVisibleGroups,
  withSectionColors,
  type ColoredGroup,
} from "@/lib/expense-groups";
import { getCurrentMonth, getTodayIso, shiftMonth } from "@/lib/format";

type Params = {
  id: string;
  categoryId: string;
  categoryName: string;
  amount: string;
  date: string;
  comment: string;
  canDelete: string;
};

// Як у додаванні: спершу сума, а «Змінити категорію» веде через розділи й категорії
type Step =
  | { kind: "form" }
  | { kind: "groups" }
  | { kind: "categories"; groupId: string };

const NO_USES: Record<string, number> = {};

export default function EditExpenseScreen() {
  const { t } = useI18n();

  const router = useRouter();
  const params = useLocalSearchParams<Params>();

  // Категорії беремо з кешу екрана "Витрати"
  const { data } = useTodayExpenses();
  const updateExpense = useUpdateExpense(params.id);
  const deleteExpense = useDeleteExpense();

  const [step, setStep] = useState<Step>({ kind: "form" });
  const [categoryId, setCategoryId] = useState(params.categoryId);
  const [amountInput, setAmountInput] = useState(params.amount);
  const [date, setDate] = useState(params.date);
  const [comment, setComment] = useState(params.comment);
  const [dateError, setDateError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const colored = data ? withSectionColors(data.groups) : [];
  const groups = getVisibleGroups(colored);
  const found = data ? findCategory(colored, categoryId) : null;

  // Приховану категорію немає серед плиток, але сервер дозволяє її залишити
  const isHiddenCategory =
    data !== undefined && !found && categoryId === params.categoryId;

  const openedGroup =
    step.kind === "categories"
      ? groups.find((group) => group.id === step.groupId)
      : undefined;

  // «Назад» з вибору категорії повертає на крок, а не закриває редагування
  usePreventRemove(step.kind !== "form", () => {
    setStep(step.kind === "categories" ? { kind: "groups" } : { kind: "form" });
  });

  const title =
    step.kind === "form"
      ? (found?.category.name ?? params.categoryName)
      : step.kind === "groups"
        ? t.expenses.pickGroup
        : (openedGroup?.name ?? "");

  const pickCategory = (id: string) => {
    setCategoryId(id);
    setStep({ kind: "form" });
  };

  // Розділ з однією категорією: одразу назад до суми з цією категорією
  const openGroup = (group: ColoredGroup) => {
    const [onlyCategory] = group.categories;

    if (group.categories.length === 1 && onlyCategory) {
      pickCategory(onlyCategory.id);
      return;
    }

    setStep({ kind: "categories", groupId: group.id });
  };

  const handleSave = () => {
    const amount = parseAmount(amountInput);

    if (!amount) {
      setFormError(t.common.amountRequired);
      return;
    }

    setFormError(null);
    setDateError(null);

    updateExpense.mutate(
      { categoryId, amount, date, comment: comment.trim() || undefined },
      {
        onSuccess: () => {
          showToast(t.expenses.saved);
          router.back();
        },
        onError: (error) => {
          // Помилки дати показуємо під полем дати
          if (error instanceof ApiRequestError && error.code === "futureDate") {
            setDateError(getErrorMessage(error));
            return;
          }

          setFormError(getErrorMessage(error));
        },
      },
    );
  };

  const handleDelete = () => {
    Alert.alert(t.expenses.deleteTitle, t.common.cannotUndo, [
      { text: t.common.cancel, style: "cancel" },
      {
        text: t.common.delete,
        style: "destructive",
        onPress: () =>
          deleteExpense.mutate(params.id, {
            onSuccess: () => router.back(),
            onError: (error) => setFormError(getErrorMessage(error)),
          }),
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen options={{ title }} />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {step.kind === "form" && (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => setStep({ kind: "groups" })}
              style={({ pressed }) => [
                styles.change,
                pressed && styles.pressed,
              ]}
            >
              <GroupIcon
                icon={found?.group.icon ?? null}
                size={18}
                color={found?.group.color}
              />
              <Text style={styles.changeText}>{t.expenses.changeCategory}</Text>
            </Pressable>

            <AmountField
              value={amountInput}
              onChangeText={setAmountInput}
              tone={found?.group.color}
            />
            <TextField
              style={styles.input}
              tone={found?.group.color}
              placeholder={t.common.commentPlaceholder}
              value={comment}
              onChangeText={setComment}
              maxLength={200}
            />
            <DateField
              value={date}
              onChange={setDate}
              minimumDate={`${shiftMonth(getCurrentMonth(), -1)}-01`}
              maximumDate={getTodayIso()}
              error={dateError ?? undefined}
            />

            {isHiddenCategory && (
              <Text style={styles.note}>
                {t.expenses.hiddenCategory(params.categoryName)}
              </Text>
            )}

            {formError && <Text style={styles.error}>{formError}</Text>}

            <View style={styles.actions}>
              <Button
                title={t.common.save}
                onPress={handleSave}
                loading={updateExpense.isPending}
              />
              {params.canDelete === "1" && (
                <Button
                  title={t.common.delete}
                  variant="secondary"
                  onPress={handleDelete}
                  loading={deleteExpense.isPending}
                />
              )}
            </View>
          </>
        )}

        {step.kind !== "form" && !data && (
          <ActivityIndicator color={colors.accent} />
        )}

        {step.kind === "groups" && data && (
          <GroupGrid
            groups={groups}
            uses={data.categoryUses ?? NO_USES}
            selectedId={found?.group.id}
            onSelect={openGroup}
          />
        )}

        {step.kind === "categories" &&
          data &&
          (openedGroup ? (
            <CategoryGrid
              categories={openedGroup.categories}
              color={openedGroup.color}
              selectedId={categoryId}
              onSelect={(category) => pickCategory(category.id)}
            />
          ) : (
            <Text style={styles.note}>{t.expenses.groupMissing}</Text>
          ))}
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
    gap: 12,
  },
  change: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  changeText: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.7,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: 14,
  },
  note: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
  },
  actions: {
    gap: 12,
    marginTop: 4,
  },
});
