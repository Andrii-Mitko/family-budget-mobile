import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

// Чи вимкнено анімацію в налаштуваннях телефона. Поки невідомо — вважаємо, що так
export function useReducedMotion(): boolean {
  const [isReduced, setIsReduced] = useState(true);

  useEffect(() => {
    let isActive = true;

    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (isActive) {
        setIsReduced(value);
      }
    });

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setIsReduced,
    );

    return () => {
      isActive = false;
      subscription.remove();
    };
  }, []);

  return isReduced;
}
