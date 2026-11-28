import { ContentStatus, Platform } from '../types/content';

export const TODAY_KEY = '2026-12-05';

export function formatDateId(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDateId(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMonthYearId(date: Date): string {
  const formatted = date.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function currentTimeLabel(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}.${mm}`;
}

export function getStatusBadgeClasses(status: ContentStatus): string {
  switch (status) {
    case 'Draft':
      return 'bg-slate-100 text-slate-600 border border-slate-200/70';
    case 'Dalam Proses':
      return 'bg-[#FFF3E0] text-[#D97706] border border-[#FDE2B8]';
    case 'Terjadwal':
      return 'bg-[#FCE7EF] text-[#E82E69] border border-[#F8C8D9]';
    case 'Selesai':
      return 'bg-[#E6F7EE] text-[#1D8A4E] border border-[#C3ECD5]';
    case 'Revisi':
      return 'bg-[#F5EBFB] text-[#9333EA] border border-[#E6CCF6]';
  }
}

export function getFlowchartStepIndex(status: ContentStatus): number {
  switch (status) {
    case 'Draft':
      return 1; // Menentukan topik & membuat konten
    case 'Dalam Proses':
      return 2; // Pengecekan kesesuaian
    case 'Revisi':
      return 2; // Cabang Tidak -> Revisi -> kembali ke Membuat / Pengecekan
    case 'Terjadwal':
      return 3; // Ya -> Menjadwalkan upload sesuai kalender
    case 'Selesai':
      return 4; // Upload konten -> Selesai
  }
}

export const ALL_PLATFORMS: Platform[] = ['Instagram', 'YouTube', 'Website', 'TikTok'];
export const ALL_STATUSES: ContentStatus[] = [
  'Draft',
  'Dalam Proses',
  'Terjadwal',
  'Selesai',
  'Revisi',
];
