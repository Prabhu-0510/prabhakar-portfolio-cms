import { createContext, useContext } from 'react';
import { PortfolioDocumentRecord } from '@/types/documents';
import { DocumentSlot } from '@/types/portfolio';

export interface PublishedDocumentsContextValue {
  documents: PortfolioDocumentRecord[];
  loading: boolean;
  resumeDocument: PortfolioDocumentRecord | null;
  getDocsForTarget: (target: string) => DocumentSlot[];
  getDocsByCategory: (categories: string[]) => DocumentSlot[];
  refresh: () => Promise<void>;
}

export const PublishedDocumentsContext = createContext<PublishedDocumentsContextValue | null>(
  null
);

export function usePortfolioDocuments() {
  const ctx = useContext(PublishedDocumentsContext);
  if (!ctx) {
    return {
      documents: [] as PortfolioDocumentRecord[],
      loading: false,
      resumeDocument: null as PortfolioDocumentRecord | null,
      getDocsForTarget: () => [] as DocumentSlot[],
      getDocsByCategory: () => [] as DocumentSlot[],
      refresh: async () => {},
    };
  }
  return ctx;
}
