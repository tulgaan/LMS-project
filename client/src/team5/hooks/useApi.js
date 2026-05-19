import { useState, useEffect, useCallback } from "react";

/**
 * Дата татах hook.
 * @param {Function} fetchFn - async функц
 * @param {Array}    deps    - өөрчлөгдөх бүрт дахин татна
 * @param {boolean}  skip    - true бол анхны fetch-г алгасана
 */
export function useApi(fetchFn, deps = [], skip = false) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(!skip);
  const [error, setError]     = useState(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err?.message || "Алдаа гарлаа");
    } finally {
      setLoading(false);
    }
   
  }, deps);

  useEffect(() => {
    if (!skip) execute();
  }, [execute, skip]);

  return { data, loading, error, refetch: execute };
}

/**
 * Mutation hook (create / update / delete).
 * Return { mutate, loading, error }.
 */
export function useMutation(mutFn) {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const mutate = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      return await mutFn(...args);
    } catch (err) {
      const msg = err?.message || "Алдаа гарлаа";
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  
  }, []);

  return { mutate, loading, error };
}
