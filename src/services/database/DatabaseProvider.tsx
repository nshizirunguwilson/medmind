import React, { createContext, useContext, useEffect, useState } from 'react';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { migrateDbIfNeeded } from './migrations';

const DatabaseContext = createContext<SQLiteDatabase | null>(null);

export function useSQLiteDatabase(): SQLiteDatabase {
  const db = useContext(DatabaseContext);
  if (!db) throw new Error('useSQLiteDatabase must be used within DatabaseProvider');
  return db;
}

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<SQLiteDatabase | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const database = await openDatabaseAsync('medmind.db');
      await migrateDbIfNeeded(database);
      if (mounted) {
        setDb(database);
        setIsReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (!isReady || !db) return null;

  return (
    <DatabaseContext.Provider value={db}>
      {children}
    </DatabaseContext.Provider>
  );
}
