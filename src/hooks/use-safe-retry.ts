import { useRef } from "react";
import { createRequestId } from "@/lib/request-id";

type Send = (body: object) => Promise<void>;

// Запис міг зберегтися, а відповідь не дійти. Тоді ті самі дані йдуть
// із тим самим номером, і сервер не створить другого запису
export function useSafeRetry(send: Send): Send {
  const failed = useRef<{ data: string; requestId: string } | null>(null);

  return async (body) => {
    const data = JSON.stringify(body);
    const requestId =
      failed.current?.data === data
        ? failed.current.requestId
        : createRequestId();

    try {
      await send({ ...body, requestId });
    } catch (error) {
      failed.current = { data, requestId };
      throw error;
    }

    if (failed.current?.requestId === requestId) {
      failed.current = null;
    }
  };
}
