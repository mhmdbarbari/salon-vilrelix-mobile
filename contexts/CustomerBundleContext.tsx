import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ApiError, getCustomerBundle } from "@/lib/api";
import type { CustomerBundle } from "@/lib/types";

interface CustomerBundleContextValue {
  bundle: CustomerBundle | null;
  loading: boolean;
  error: string;
  refresh: () => void;
}

const CustomerBundleContext = createContext<CustomerBundleContextValue | null>(null);

export function CustomerBundleProvider({
  customerId,
  children,
}: {
  customerId: string;
  children: ReactNode;
}) {
  const [bundle, setBundle] = useState<CustomerBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    getCustomerBundle(customerId)
      .then(setBundle)
      .catch((err) => setError(err instanceof ApiError ? err.message : "network"))
      .finally(() => setLoading(false));
  }, [customerId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <CustomerBundleContext.Provider value={{ bundle, loading, error, refresh: load }}>
      {children}
    </CustomerBundleContext.Provider>
  );
}

export function useCustomerBundle() {
  const ctx = useContext(CustomerBundleContext);
  if (!ctx) throw new Error("useCustomerBundle must be used within CustomerBundleProvider");
  return ctx;
}
