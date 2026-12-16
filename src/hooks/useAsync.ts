import { useCallback, useEffect, useState } from "react";

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let ativo = true;
    setLoading(true);
    setError(null);
    fn()
      .then((d) => ativo && setData(d))
      .catch((e: unknown) => ativo && setError(e instanceof Error ? e.message : "Erro inesperado"))
      .finally(() => ativo && setLoading(false));
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const recarregar = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, recarregar };
}
