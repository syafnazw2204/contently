import { useMemo } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  User,
} from 'lucide-react';
import { ContentItem } from '../types/content';
import {
  TODAY_KEY,
  formatDateId,
  formatMonthYearId,
  getStatusBadgeClasses,
  toDateKey,
} from '../utils/contentUtils';
import { PlatformIcon } from './PlatformIcon';

interface CalendarPageProps {
  contents: ContentItem[];
  monthCursor: Date;
  selectedDate: string;
  onChangeMonth: (delta: number) => void;
  onChangeYear: (year: number) => void;
  onSelectDate: (dateKey: string) => void;
  onCreateForDate: (dateKey: string) => void;
  onViewContent: (item: ContentItem) => void;
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function CalendarPage({
  contents,
  monthCursor,
  selectedDate,
  onChangeMonth,
  onChangeYear,
  onSelectDate,
  onCreateForDate,
  onViewContent,
}: CalendarPageProps) {
  const currentYear = monthCursor.getFullYear();

  const calendarCells = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const totalCells = startOffset + daysInMonth > 35 ? 42 : 35;

    return Array.from({ length: totalCells }, (_, idx) => {
      const dayNum = idx - startOffset + 1;
      let cellDate: Date;
      let dim = false;
      if (dayNum < 1) {
        cellDate = new Date(year, month - 1, prevMonthDays + dayNum);
        dim = true;
      } else if (dayNum > daysInMonth) {
        cellDate = new Date(year, month + 1, dayNum - daysInMonth);
        dim = true;
      } else {
        cellDate = new Date(year, month, dayNum);
      }
      const key = toDateKey(
        cellDate.getFullYear(),
        cellDate.getMonth(),
        cellDate.getDate()
      );
      const dayItems = contents
        .filter((c) => c.date === key)
        .sort((a, b) => a.time.localeCompare(b.time));
      return {
        key,
        day: cellDate.getDate(),
        dim,
        items: dayItems,
        isToday: key === TODAY_KEY,
        isSelected: key === selectedDate,
      };
    });
  }, [monthCursor, contents, selectedDate]);

  const selectedItems = useMemo(
    () =>
      contents
        .filter((c) => c.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [contents, selectedDate]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[22px] lg:text-[26px] font-bold tracking-[-0.02em] text-[#1F1A24]">
            Kalender Konten
          </h1>
          <p className="text-[13px] lg:text-[14px] text-[#7B6974] mt-0.5">
            Atur dan pantau seluruh jadwal publikasi konten secara bulanan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onCreateForDate(selectedDate)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[12px] bg-[#F43F78] hover:bg-[#E02D66] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Jadwal Konten
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Calendar Grid Card */}
        <div className="xl:col-span-8 bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-6 shadow-[0_6px_22px_rgba(225,91,139,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="w-5 h-5 text-[#F43F78]" />
              <h2 className="text-[16px] lg:text-[18px] font-bold text-[#1F1A24]">
                {formatMonthYearId(monthCursor)}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Pilih tahun"
                value={currentYear}
                onChange={(e) => onChangeYear(Number(e.target.value))}
                className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[#F8DCE6] bg-[#FFF8FA] text-[13px] font-semibold text-[#4F3E49] focus:outline-none focus:border-[#F43F78]"
              >
                {[2025, 2026, 2027, 2028].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>

              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() => onChangeMonth(-1)}
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-[10px] bg-[#FFF0F5] text-[#F43F78] hover:bg-[#FCE7EF] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() => onChangeMonth(1)}
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-[10px] bg-[#FFF0F5] text-[#F43F78] hover:bg-[#FCE7EF] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 mb-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center py-2 rounded-[10px] bg-[#FFF0F5] text-[12px] font-semibold text-[#5C4954]"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell) => (
              <div
                key={cell.key}
                role="button"
                tabIndex={0}
                onClick={() => onSelectDate(cell.key)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDate(cell.key);
                  }
                }}
                className={`min-h-[54px] sm:min-h-[86px] lg:min-h-[104px] p-1.5 sm:p-2 rounded-[12px] border text-left flex flex-col justify-between cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F78] ${
                  cell.isSelected
                    ? 'border-[#F43F78] bg-[#FFF5F8]'
                    : 'border-[#F8E7EE] bg-white hover:bg-[#FFF9FB]'
                } ${cell.dim ? 'opacity-45' : ''}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] sm:text-[13px] font-bold tabular-nums ${
                      cell.isToday
                        ? 'bg-[#F43F78] text-white'
                        : cell.isSelected
                          ? 'bg-[#F8B8CE] text-[#A61B4D]'
                          : 'text-[#1F1A24]'
                    }`}
                  >
                    {cell.day}
                  </span>
                  {cell.items.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-[#F43F78] shrink-0" />
                  )}
                </div>

                {/* Desktop & tablet clickable event previews */}
                <div className="hidden sm:flex flex-col gap-1 w-full mt-1">
                  {cell.items.slice(0, 2).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      title={`${item.title} (${item.status} · ${item.time} WIB)`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDate(cell.key);
                        onViewContent(item);
                      }}
                      className="block w-full text-left truncate text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-[#FCE7EF] text-[#C8275D] hover:bg-[#F43F78] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F78]"
                    >
                      {item.title}
                    </button>
                  ))}
                  {cell.items.length > 2 && (
                    <span className="text-[10px] font-semibold text-[#8E7985] pl-1">
                      +{cell.items.length - 2} lagi
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Date Detail Panel */}
        <div className="xl:col-span-4 bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-5 shadow-[0_6px_22px_rgba(225,91,139,0.05)]">
          <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#F8E7EE]">
            <div>
              <p className="text-[12px] font-semibold text-[#F43F78]">
                Detail Jadwal
              </p>
              <h3 className="text-[16px] font-bold text-[#1F1A24]">
                {formatDateId(selectedDate)}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onCreateForDate(selectedDate)}
              className="min-h-[38px] px-3 py-1.5 rounded-[10px] bg-[#FFF0F5] text-[#F43F78] hover:bg-[#FCE7EF] text-[12px] font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Jadwalkan
            </button>
          </div>

          {selectedItems.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-[13px] text-[#7B6974] mb-4">
                Belum ada konten dijadwalkan pada tanggal ini.
              </p>
              <button
                type="button"
                onClick={() => onCreateForDate(selectedDate)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[12px] bg-[#F43F78] text-white text-[13px] font-semibold"
              >
                <Plus className="w-4 h-4" />
                Tambah Konten di Tanggal Ini
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onViewContent(item)}
                  className="w-full text-left p-3.5 rounded-[14px] border border-[#F8E7EE] hover:border-[#F8B8CE] hover:bg-[#FFF9FB] transition-colors space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[14px] font-bold text-[#1F1A24] leading-snug">
                      {item.title}
                    </h4>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${getStatusBadgeClasses(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#7B6974]">
                    <span className="inline-flex items-center gap-1">
                      <PlatformIcon platform={item.platform} className="w-3.5 h-3.5 text-[#F43F78]" />
                      {item.platform}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#F43F78]" />
                      {item.time} WIB
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-[#F43F78]" />
                      {item.owner || '-'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
