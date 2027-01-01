import { useState } from "react";

// Кружечок оновлення лише після жесту: фонове оновлення його не вмикає
export function usePullRefresh(refetch: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    void refetch().finally(() => setRefreshing(false));
  };

  return { refreshing, onRefresh };
}
