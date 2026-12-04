import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'folders',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'parent_id', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'sets',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'language', type: 'string' },
        { name: 'target_language', type: 'string' },
        { name: 'folder_id', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'cards',
      columns: [
        { name: 'word', type: 'string' },
        { name: 'definition', type: 'string' },
        { name: 'image_uri', type: 'string', isOptional: true },
        { name: 'set_id', type: 'string' },
        { name: 'order', type: 'number' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'progress',
      columns: [
        { name: 'card_id', type: 'string' },
        { name: 'set_id', type: 'string' },
        { name: 'user_id', type: 'string' },
        { name: 'mode', type: 'string' }, // 'flashcards' | 'learn'
        { name: 'mastery', type: 'number' }, // 0-1
        { name: 'due_date', type: 'number' },
        { name: 'interval', type: 'number' },
        { name: 'repetitions', type: 'number' },
        { name: 'ease_factor', type: 'number' },
        { name: 'last_reviewed', type: 'number', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
  ],
});