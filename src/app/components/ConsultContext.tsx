import { createContext, useContext, useState, type ReactNode } from 'react';

const ConsultContext = createContext<{
  open: boolean;
  question: string;
  ask: (question?: string) => void;
  close: () => void;
}>({ open: false, question: '', ask: () => {}, close: () => {} });

export function ConsultProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <ConsultContext.Provider
      value={{
        open: draft !== null,
        question: draft ?? '',
        ask: (question = '') => setDraft(question),
        close: () => setDraft(null),
      }}
    >
      {children}
    </ConsultContext.Provider>
  );
}

export function useConsult() {
  return useContext(ConsultContext);
}
