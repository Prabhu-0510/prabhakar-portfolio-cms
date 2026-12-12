import { useState, useEffect } from 'react';
import { portfolioData } from '@/data/portfolioData';
import { PortfolioData } from '@/types/portfolio';

/**
 * Hook to access portfolio data safely with loading and error states
 */
export function usePortfolioData() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Synchronous or asynchronous retrieval ready for future CMS / API integration
    setData(portfolioData);
    setIsLoading(false);
  }, []);

  return { data, isLoading };
}
