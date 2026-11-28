export type PageId =
  | 'home'
  | 'calendar'
  | 'create'
  | 'content'
  | 'revision'
  | 'stats'
  | 'settings';

export type ContentStatus =
  | 'Draft'
  | 'Dalam Proses'
  | 'Terjadwal'
  | 'Selesai'
  | 'Revisi';

export type Platform = 'Instagram' | 'TikTok' | 'YouTube' | 'Website';

export type ContentType =
  | 'Informasi'
  | 'Edukasi'
  | 'Promosi'
  | 'Berita'
  | 'Hiburan';

export interface ContentItem {
  id: number;
  title: string;
  description: string;
  type: ContentType;
  platform: Platform;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  owner: string;
  status: ContentStatus;
  notes: string;
  revisionDate?: string; // YYYY-MM-DD
  updatedAt: string; // ISO string
}

export interface ActivityItem {
  id: string;
  time: string;
  text: string;
  contentId?: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  targetPage?: PageId;
  contentId?: number;
}

export interface UserSettings {
  name: string;
  email: string;
  avatarUrl: string;
  notifySchedule: boolean;
  notifyRevision: boolean;
  notifyDigest: boolean;
  compactView: boolean;
  defaultMobileHome: boolean;
}
