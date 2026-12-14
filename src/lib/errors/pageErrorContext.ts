'use client';
import { createContext } from 'react';
export const pageErrorContext = createContext<
  ((id: string, message: string | undefined) => void) | null
>(null);
