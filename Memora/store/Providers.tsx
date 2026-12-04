import React from 'react';
import { WatermelonDBProvider } from '@nozbe/watermelondb';
import { database } from '@/db/database';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WatermelonDBProvider database={database}>
      {children}
    </WatermelonDBProvider>
  );
}