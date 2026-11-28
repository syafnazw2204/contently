import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Eye,
  FileText,
  MoreVertical,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { ActivityItem, ContentItem, PageId, Platform, UserSettings } from '../types/content';
import {
  TODAY_KEY,
  formatDateId,
  formatMonthYearId,
  getStatusBadgeClasses,
  toDateKey,
} from '../utils/contentUtils';
import { PlatformIcon } from './PlatformIcon';

interface DashboardHomeProps {
  contents: ContentItem[];
  activities: ActivityItem[];
  settings: UserSettings;
  monthCursor: Date;
  selectedDate: string;
  onChangeMonth: (delta: number) => void;
  onSelectDate: (dateKey: string) => void;
  onNavigate: (page: PageId) => void;
  onViewContent: (item: ContentItem) => void;
  onEditContent: (item: ContentItem) => void;
  onDeleteContent: (item: ContentItem) => void;
  onCreateForDate: (dateKey: string) => void;
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function DashboardHome({
  contents,
  activities,
  settings,
  monthCursor,
  selectedDate,
  onChangeMonth,
  onSelectDate,
  onNavigate,
  onViewContent,
  onEditContent,
  onDeleteContent,
  onCreateForDate,
}: DashboardHomeProps) {
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [periodFilter, setPeriodFilter] = useState<'Bulan Ini' | '3 Bulan'>('Bulan Ini');
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function closeOnOutside(e: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
      }
    }
    document.addEventListener('mousedown', closeOnOutside);
    return () => document.removeEventListener('mousedown', closeOnOutside);
  }, []);

  const totalCount = contents.length;
  const scheduledCount = contents.filter((c) => c.status === 'Terjadwal').length;
  const doneCount = contents.filter((c) => c.status === 'Selesai').length;
  const revisionCount = contents.filter((c) => c.status === 'Revisi').length;

  const summaryCards = [
    {
      label: 'Total Konten',
      value: totalCount,
      trend: '↑ 20%',
      icon: FileText,
      target: 'content' as PageId,
    },
    {
      label: 'Terjadwal',
      value: scheduledCount,
      trend: '↑ 14%',
      icon: Calendar,
      target: 'calendar' as PageId,
    },
    {
      label: 'Selesai',
      value: doneCount,
      trend: '↑ 33%',
      icon: CheckCircle2,
      target: 'stats' as PageId,
    },
    {
      label: 'Revisi',
      value: revisionCount,
      trend: revisionCount > 0 ? `• ${revisionCount} perlu aksi` : '↑ 0%',
      icon: RefreshCw,
      target: 'revision' as PageId,
    },
  ];

  // Build calendar cells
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
      const dayContents = contents.filter((c) => c.date === key);
      return {
        key,
        day: cellDate.getDate(),
        dim,
        hasContent: dayContents.length > 0,
        count: dayContents.length,
        isToday: key === TODAY_KEY,
        isSelected: key === selectedDate,
      };
    });
  }, [monthCursor, contents, selectedDate]);

  const selectedDateContents = useMemo(
    () =>
      contents
        .filter((c) => c.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [contents, selectedDate]
  );

  const upcomingContents = useMemo(
    () =>
      contents
        .filter((c) => c.status !== 'Selesai')
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
        .slice(0, 3),
    [contents]
  );

  // Weekly chart data derived from contents + baseline progression
  const weeklyPoints = useMemo(() => {
    const weeks = [0, 0, 0, 0];
    contents.forEach((c) => {
      const day = Number(c.date.split('-')[2]) || 1;
      if (day <= 7) weeks[0] += 1;
      else if (day <= 15) weeks[1] += 1;
      else if (day <= 22) weeks[2] += 1;
      else weeks[3] += 1;
    });
    // Cumulative or smooth visual scale matching reference (Minggu 1..4)
    const base =
      periodFilter === 'Bulan Ini'
        ? [
            Math.max(4, weeks[0] + 3),
            Math.max(7, weeks[1] + 7),
            Math.max(8, weeks[2] + 6),
            Math.max(10, weeks[3] + 8),
          ]
        : [6, 9, 11, Math.min(15, contents.length + 2)];

    const xCoords = [46, 178, 310, 442];
    const maxY = 15;
    return base.map((val, idx) => {
      const clamped = Math.min(maxY, Math.max(0, val));
      const y = 155 - (clamped / maxY) * 130;
      return { label: `Minggu ${idx + 1}`, value: clamped, x: xCoords[idx], y };
    });
  }, [contents, periodFilter]);

  const platformBreakdown = useMemo(() => {
    const primaryPlatforms: Platform[] = ['Instagram', 'YouTube', 'Website'];
    const total = Math.max(1, contents.length);
    return primaryPlatforms.map((platform) => {
      const count = contents.filter((c) => c.platform === platform).length;
      const pct = Math.round((count / total) * 100);
      return { platform, count, pct };
    });
  }, [contents]);

  const linePath = weeklyPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
  const areaPath = `${linePath} L ${weeklyPoints[weeklyPoints.length - 1].x} 155 L ${weeklyPoints[0].x} 155 Z`;

  return (
    <div className="space-y-5">
      {/* Mobile Greeting */}
      <div className="lg:hidden pt-1">
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#1F1A24]">
          Halo, {settings.name}!
        </h1>
        <p className="text-[13px] text-[#7B6974] mt-0.5">
          Semangat membuat konten terbaik untuk publik.
        </p>
      </div>

      {/* 4 Summary Cards */}
      <section aria-label="Ringkasan konten" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 lg:gap-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="text-left bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-5 shadow-[0_6px_22px_rgba(225,91,139,0.05)] hover:border-[#F8B8CE] transition-colors flex items-center gap-3.5 lg:gap-4 min-h-[96px] lg:min-h-[116px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F78]"
            >
              <div className="w-12 h-12 lg:w-16 lg:h-16 rounded-full bg-[#FFF0F5] text-[#F43F78] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 lg:w-7 lg:h-7" />
              </div>
              <div className="min-w-0">
                <div className="text-[22px] lg:text-[28px] font-bold text-[#1F1A24] leading-tight tabular-nums">
                  {card.value}
                </div>
                <div className="text-[12px] lg:text-[14px] text-[#7B6974] truncate">
                  {card.label}
                </div>
                <div className="text-[11px] lg:text-[12px] font-semibold text-[#F43F78] mt-1 tabular-nums">
                  {card.trend}
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Middle 2 Panels: Kalender Konten & Jadwal Konten Mendatang */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Panel A: Kalender Konten */}
        <div className="lg:col-span-6 bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-5 shadow-[0_6px_22px_rgba(225,91,139,0.05)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[16px] lg:text-[18px] font-bold text-[#1F1A24] flex items-center gap-2.5">
              <CalendarDays className="w-5 h-5 text-[#F43F78] shrink-0" />
              <span>Kalender Konten</span>
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() => onChangeMonth(-1)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#F43F78] hover:bg-[#FFF0F5] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[13px] lg:text-[14px] font-semibold text-[#1F1A24] min-w-[116px] text-center">
                {formatMonthYearId(monthCursor)}
              </span>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() => onChangeMonth(1)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#F43F78] hover:bg-[#FFF0F5] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday header strip */}
          <div className="grid grid-cols-7 bg-[#FFF0F5] rounded-[12px] py-2 mb-1.5">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[12px] font-semibold text-[#5C4954]"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell) => (
              <button
                key={cell.key}
                type="button"
                onClick={() => onSelectDate(cell.key)}
                className={`relative h-[42px] lg:h-[46px] rounded-[10px] border border-[#FBF0F4] flex flex-col items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F43F78] ${
                  cell.dim ? 'text-[#C6B6BF]' : 'text-[#1F1A24]'
                } hover:bg-[#FFF5F8]`}
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[13px] tabular-nums transition-colors ${
                    cell.isToday
                      ? 'bg-[#F43F78] text-white font-bold'
                      : cell.isSelected
                        ? 'bg-[#F8B8CE] text-[#A61B4D] font-bold'
                        : 'font-medium'
                  }`}
                >
                  {cell.day}
                </span>
                {cell.hasContent && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full absolute bottom-1 ${
                      cell.isToday ? 'bg-white' : 'bg-[#F43F78]'
                    }`}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Selected Date Schedule Drawer inside card */}
          <div className="mt-4 pt-3.5 border-t border-[#F8E7EE]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[12px] font-semibold text-[#7B6974]">
                Jadwal pada {formatDateId(selectedDate)}
              </span>
              <button
                type="button"
                onClick={() => onCreateForDate(selectedDate)}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#F43F78] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah
              </button>
            </div>

            {selectedDateContents.length === 0 ? (
              <p className="text-[12px] text-[#8E7985]">
                Belum ada konten dijadwalkan pada tanggal ini.
              </p>
            ) : (
              <div className="space-y-1.5">
                {selectedDateContents.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onViewContent(item)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[11px] bg-[#FFF7FA] hover:bg-[#FFF0F5] transition-colors text-left"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#1F1A24] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#7B6974] tabular-nums">
                        {item.platform} · {item.time} WIB
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${getStatusBadgeClasses(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Panel B: Jadwal Konten Mendatang */}
        <div
          ref={menuContainerRef}
          className="lg:col-span-6 bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-5 shadow-[0_6px_22px_rgba(225,91,139,0.05)] flex flex-col"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[16px] lg:text-[18px] font-bold text-[#1F1A24] flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-[#F43F78] shrink-0" />
              <span>Jadwal Konten Mendatang</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('content')}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#F43F78] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#F8E7EE] flex-1">
            {upcomingContents.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[14px] text-[#7B6974] mb-3">
                  Semua jadwal konten sudah selesai dipublikasikan.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('create')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[12px] bg-[#F43F78] text-white text-[13px] font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  Buat Konten Baru
                </button>
              </div>
            ) : (
              upcomingContents.map((item) => (
                <div
                  key={item.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex items-center gap-3.5"
                >
                  <button
                    type="button"
                    onClick={() => onViewContent(item)}
                    className="w-12 h-12 lg:w-14 lg:h-14 rounded-[14px] bg-[#FFF0F5] text-[#F43F78] flex items-center justify-center shrink-0 hover:bg-[#FCE7EF] transition-colors"
                    aria-label={`Lihat detail ${item.title}`}
                  >
                    <FileText className="w-5 h-5 lg:w-6 lg:h-6" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onViewContent(item)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <h3 className="text-[14px] font-bold text-[#1F1A24] leading-snug line-clamp-2 hover:text-[#F43F78] transition-colors">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-[12px] text-[#7B6974] mt-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-[#F43F78] shrink-0" />
                      <span className="truncate">
                        {formatDateId(item.date)} • {item.time} WIB
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[11px] lg:text-[12px] font-semibold px-3 py-1.5 rounded-full whitespace-nowrap ${getStatusBadgeClasses(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>

                    <div className="relative">
                      <button
                        type="button"
                        aria-label={`Opsi untuk ${item.title}`}
                        onClick={() =>
                          setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                        }
                        className="min-h-[40px] min-w-[32px] flex items-center justify-center rounded-lg text-[#F43F78] hover:bg-[#FFF0F5] transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {openMenuId === item.id && (
                        <div className="absolute right-0 mt-1 w-40 bg-white border border-[#F8DCE6] rounded-[14px] shadow-[0_12px_28px_rgba(31,26,36,0.12)] py-1.5 z-40">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onViewContent(item);
                            }}
                            className="flex items-center gap-2 w-full px-3.5 py-2 text-[13px] font-medium text-[#1F1A24] hover:bg-[#FFF5F8]"
                          >
                            <Eye className="w-4 h-4 text-[#F43F78]" />
                            Lihat Detail
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onEditContent(item);
                            }}
                            className="flex items-center gap-2 w-full px-3.5 py-2 text-[13px] font-medium text-[#1F1A24] hover:bg-[#FFF5F8]"
                          >
                            <Edit3 className="w-4 h-4 text-[#F43F78]" />
                            Edit Konten
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              onDeleteContent(item);
                            }}
                            className="flex items-center gap-2 w-full px-3.5 py-2 text-[13px] font-medium text-[#DC2626] hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Bottom 2 Panels: Ringkasan Performa & Aktivitas Terbaru */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Panel C: Ringkasan Performa */}
        <div className="lg:col-span-6 bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-5 shadow-[0_6px_22px_rgba(225,91,139,0.05)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[16px] lg:text-[18px] font-bold text-[#1F1A24] flex items-center gap-2.5">
              <BarChart3 className="w-5 h-5 text-[#F43F78] shrink-0" />
              <span>Ringkasan Performa</span>
            </h2>
            <select
              aria-label="Periode performa"
              value={periodFilter}
              onChange={(e) =>
                setPeriodFilter(e.target.value as 'Bulan Ini' | '3 Bulan')
              }
              className="text-[13px] font-medium text-[#624E5B] bg-transparent border border-[#F8DCE6] rounded-[10px] px-2.5 py-1.5 focus:outline-none focus:border-[#F43F78]"
            >
              <option value="Bulan Ini">Bulan Ini</option>
              <option value="3 Bulan">3 Bulan</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            {/* Line/Area Chart */}
            <div className="sm:col-span-7 relative">
              <svg
                viewBox="0 0 475 182"
                className="w-full h-[165px] overflow-visible"
                role="img"
                aria-label="Grafik perkembangan konten per minggu"
              >
                <defs>
                  <linearGradient id="pinkAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F43F78" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#F43F78" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                <g stroke="#F8E7EE" strokeWidth="1">
                  {[25, 68, 112, 155].map((y) => (
                    <line key={y} x1="36" y1={y} x2="458" y2={y} />
                  ))}
                  {weeklyPoints.map((pt) => (
                    <line key={pt.label} x1={pt.x} y1="25" x2={pt.x} y2="155" />
                  ))}
                </g>

                {/* Y Axis Labels */}
                <g
                  fill="#8E7985"
                  fontSize="11"
                  className="tabular-nums"
                  textAnchor="end"
                >
                  <text x="26" y="159">
                    0
                  </text>
                  <text x="26" y="116">
                    5
                  </text>
                  <text x="26" y="72">
                    10
                  </text>
                  <text x="26" y="29">
                    15
                  </text>
                </g>

                {/* Area + Line */}
                <path d={areaPath} fill="url(#pinkAreaGrad)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#F43F78"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Points + Interactive Hit Areas */}
                {weeklyPoints.map((pt, idx) => (
                  <g
                    key={pt.label}
                    onMouseEnter={() => setHoveredWeek(idx)}
                    onMouseLeave={() => setHoveredWeek(null)}
                    onClick={() =>
                      setHoveredWeek((prev) => (prev === idx ? null : idx))
                    }
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="5"
                      fill="#F43F78"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                    {hoveredWeek === idx && (
                      <g>
                        <rect
                          x={pt.x - 24}
                          y={pt.y - 30}
                          width="48"
                          height="22"
                          rx="6"
                          fill="#1F1A24"
                        />
                        <text
                          x={pt.x}
                          y={pt.y - 15}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="10"
                          fontWeight="700"
                        >
                          {pt.value} konten
                        </text>
                      </g>
                    )}
                    <text
                      x={pt.x}
                      y="174"
                      textAnchor="middle"
                      fill="#7B6974"
                      fontSize="11"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Platform Distribution */}
            <div className="sm:col-span-5 space-y-4">
              {platformBreakdown.map((item) => (
                <div key={item.platform} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[10px] bg-[#FFF0F5] text-[#F43F78] flex items-center justify-center shrink-0">
                    <PlatformIcon platform={item.platform} className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[13px] font-semibold text-[#1F1A24]">
                        {item.platform}
                      </span>
                      <span className="text-[13px] font-bold text-[#1F1A24] tabular-nums">
                        {item.pct}%
                      </span>
                    </div>
                    <div className="h-2 bg-[#F8E7EE] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#F8B8CE] to-[#F43F78] rounded-full transition-all duration-300"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Panel D: Aktivitas Terbaru */}
        <div className="lg:col-span-6 bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-5 shadow-[0_6px_22px_rgba(225,91,139,0.05)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[16px] lg:text-[18px] font-bold text-[#1F1A24] flex items-center gap-2.5">
              <Activity className="w-5 h-5 text-[#F43F78] shrink-0" />
              <span>Aktivitas Terbaru</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('content')}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#F43F78] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#F8E7EE]">
            {activities.slice(0, 4).map((act) => (
              <div
                key={act.id}
                className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#F8B8CE] mt-1.5 shrink-0" />
                <span className="text-[12px] font-medium text-[#8E7985] tabular-nums w-11 shrink-0 pt-0.5">
                  {act.time}
                </span>
                <p className="text-[13px] text-[#352B31] leading-relaxed">
                  {act.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
