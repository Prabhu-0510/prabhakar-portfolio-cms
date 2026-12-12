import React from 'react';
import { usePublishedDocuments } from '@/hooks/usePublishedDocuments';
import { PublishedDocumentsContext } from '@/hooks/usePortfolioDocuments';

export const PublishedDocumentsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const value = usePublishedDocuments();
  return (
    <PublishedDocumentsContext.Provider value={value}>
      {children}
    </PublishedDocumentsContext.Provider>
  );
};
