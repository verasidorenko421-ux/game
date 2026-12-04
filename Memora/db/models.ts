import { Model } from '@nozbe/watermelondb';
import { field, text, date, children } from '@nozbe/watermelondb/decorators';

export class Folder extends Model {
  static table = 'folders';
  static associations = {
    sets: { type: 'has_many', foreignKey: 'folder_id' },
    subfolders: { type: 'has_many', foreignKey: 'parent_id' },
  };

  @text('name') name!: string;
  @text('parent_id') parentId!: string | undefined;
  @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;

  @children('sets') sets!: any;
  @children('subfolders') subfolders!: any;
}

export class StudySet extends Model {
  static table = 'sets';
  static associations = {
    cards: { type: 'has_many', foreignKey: 'set_id' },
    folder: { type: 'belongs_to', key: 'folder_id' },
  };

  @text('name') name!: string;
  @text('language') language!: string;
  @text('target_language') targetLanguage!: string;
  @text('folder_id') folderId!: string | undefined;
  @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;

  @children('cards') cards!: any;
}

export class Card extends Model {
  static table = 'cards';
  static associations = {
    set: { type: 'belongs_to', key: 'set_id' },
  };

  @text('word') word!: string;
  @text('definition') definition!: string;
  @text('image_uri') imageUri!: string | undefined;
  @text('set_id') setId!: string;
  @field('order') order!: number;
  @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}

export class Progress extends Model {
  static table = 'progress';
  static associations = {
    card: { type: 'belongs_to', key: 'card_id' },
    set: { type: 'belongs_to', key: 'set_id' },
  };

  @text('card_id') cardId!: string;
  @text('set_id') setId!: string;
  @text('user_id') userId!: string;
  @text('mode') mode!: 'flashcards' | 'learn';
  @field('mastery') mastery!: number;
  @field('due_date') dueDate!: number;
  @field('interval') interval!: number;
  @field('repetitions') repetitions!: number;
  @field('ease_factor') easeFactor!: number;
  @date('last_reviewed') lastReviewed!: Date | undefined;
  @date('created_at') createdAt!: Date;
  @date('updated_at') updatedAt!: Date;
}