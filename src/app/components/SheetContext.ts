import { createContext } from 'react';

export const InDetailSheet = createContext(false);

// Shared only in this page's React tree. No form data in storage, URLs or history.
export type InquiryDraft = {
  organization?: string;
  manager?: string;
  contact?: string;
  mobile?: string;
  email?: string;
  tasks: Record<string, string>;
};
export const DraftCache = createContext<{current:InquiryDraft} | null>(null);
