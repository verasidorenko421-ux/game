import { Database } from '@nozbe/watermelondb';
import { SQLiteAdapter } from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './schema';
import { Folder } from './models';
import { StudySet } from './models';
import { Card } from './models';
import { Progress } from './models';

const adapter = new SQLiteAdapter({
  schema,
  dbName: 'memora',
  migrations: [],
  jsi: true,
  onSetUpError: (error) => {
    console.error('Database setup error:', error);
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Folder, StudySet, Card, Progress],
});