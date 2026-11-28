import { useMemo, useState } from 'react';
import {
  Calendar,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
  User,
} from 'lucide-react';
import { ContentItem, ContentStatus, Platform } from '../types/content';
import {
  ALL_PLATFORMS,
  ALL_STATUSES,
  formatShortDateId,
  getStatusBadgeClasses,
} from '../utils/contentUtils';
import { PlatformIcon } from './PlatformIcon';

interface ContentListPageProps {
  contents: ContentItem[];
  onCreateNew: () => void;
  onView: (item: ContentItem) => void;
  onEdit: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
}

export function ContentListPage({
  contents,
  onCreateNew,
  onView,
  onEdit,
  onDelete,
}: ContentListPageProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | ContentStatus>('');
  const [platformFilter, setPlatformFilter] = useState<'' | Platform>('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contents
      .filter((item) => {
        const matchesTitle =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.owner.toLowerCase().includes(q);
        const matchesStatus = !statusFilter || item.status === statusFilter;
        const matchesPlatform =
          !platformFilter || item.platform === platformFilter;
        return matchesTitle && matchesStatus && matchesPlatform;
      })
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  }, [contents, query, statusFilter, platformFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[22px] lg:text-[26px] font-bold tracking-[-0.02em] text-[#1F1A24]">
            Daftar Konten
          </h1>
          <p className="text-[13px] lg:text-[14px] text-[#7B6974] mt-0.5">
            Kelola, cari, dan pantau seluruh progres konten dalam satu tempat.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[12px] bg-[#F43F78] hover:bg-[#E02D66] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Buat Konten
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#F8DCE6] rounded-[18px] p-3.5 lg:p-4 shadow-[0_6px_22px_rgba(225,91,139,0.05)] flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8E7985] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul konten atau penanggung jawab..."
            className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-[12px] border border-[#F8DCE6] bg-[#FFFAFB] text-[13px] text-[#1F1A24] placeholder:text-[#A3919C] focus:outline-none focus:border-[#F43F78] focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-2 md:flex gap-2.5">
          <select
            aria-label="Filter platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as '' | Platform)}
            className="min-h-[44px] px-3 py-2 rounded-[12px] border border-[#F8DCE6] bg-[#FFFAFB] text-[13px] font-medium text-[#4F3E49] focus:outline-none focus:border-[#F43F78]"
          >
            <option value="">Semua Platform</option>
            {ALL_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as '' | ContentStatus)}
            className="min-h-[44px] px-3 py-2 rounded-[12px] border border-[#F8DCE6] bg-[#FFFAFB] text-[13px] font-medium text-[#4F3E49] focus:outline-none focus:border-[#F43F78]"
          >
            <option value="">Semua Status</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#F8DCE6] rounded-[18px] p-10 text-center shadow-[0_6px_22px_rgba(225,91,139,0.05)]">
          <p className="text-[14px] text-[#7B6974] mb-4">
            Tidak ada konten yang sesuai dengan pencarian atau filter saat ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setPlatformFilter('');
              setStatusFilter('');
            }}
            className="min-h-[44px] px-4 py-2 rounded-[12px] bg-[#FFF0F5] text-[#F43F78] text-[13px] font-semibold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Card List (< md) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#F8DCE6] rounded-[18px] p-4 shadow-[0_6px_22px_rgba(225,91,139,0.05)] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onView(item)}
                    className="text-left flex-1 min-w-0"
                  >
                    <h3 className="text-[14px] font-bold text-[#1F1A24] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-[#7B6974] mt-0.5">
                      {item.type} · {item.platform}
                    </p>
                  </button>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${getStatusBadgeClasses(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#6E5C67] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#F43F78]" />
                    {formatShortDateId(item.date)} · {item.time} WIB
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#F43F78]" />
                    {item.owner || '-'}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-[#F8E7EE] flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onView(item)}
                    className="min-h-[40px] px-3 py-1.5 rounded-[10px] bg-[#FFF8FA] border border-[#F8DCE6] text-[#4F3E49] text-[12px] font-semibold inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#F43F78]" />
                    Detail
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="min-h-[40px] px-3 py-1.5 rounded-[10px] bg-[#FFF0F5] text-[#F43F78] text-[12px] font-semibold inline-flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus ${item.title}`}
                    onClick={() => onDelete(item)}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[10px] bg-red-50 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop & Tablet Table (md+) */}
          <div className="hidden md:block bg-white border border-[#F8DCE6] rounded-[18px] shadow-[0_6px_22px_rgba(225,91,139,0.05)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FFF8FA] border-b border-[#F8E7EE] text-[12px] font-bold text-[#7B6974]">
                    <th className="py-3.5 px-5">Nama Konten</th>
                    <th className="py-3.5 px-4">Platform</th>
                    <th className="py-3.5 px-4">Tanggal Publikasi</th>
                    <th className="py-3.5 px-4">Penanggung Jawab</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8E7EE]">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FFF9FB] transition-colors"
                    >
                      <td className="py-3.5 px-5 max-w-[300px]">
                        <button
                          type="button"
                          onClick={() => onView(item)}
                          className="text-left group"
                        >
                          <div className="text-[13.5px] font-bold text-[#1F1A24] group-hover:text-[#F43F78] transition-colors">
                            {item.title}
                          </div>
                          <div className="text-[12px] text-[#8E7985]">
                            {item.type}
                          </div>
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#352B31]">
                          <PlatformIcon
                            platform={item.platform}
                            className="w-4 h-4 text-[#F43F78]"
                          />
                          {item.platform}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[13px] text-[#352B31] tabular-nums whitespace-nowrap">
                        {formatShortDateId(item.date)} · {item.time}
                      </td>
                      <td className="py-3.5 px-4 text-[13px] text-[#352B31]">
                        {item.owner || '-'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block text-[12px] font-semibold px-3 py-1 rounded-full whitespace-nowrap ${getStatusBadgeClasses(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onView(item)}
                            className="px-3 py-1.5 rounded-[10px] bg-[#FFF8FA] border border-[#F8DCE6] text-[#4F3E49] hover:border-[#F8B8CE] text-[12px] font-semibold"
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            className="px-3 py-1.5 rounded-[10px] bg-[#FFF0F5] text-[#F43F78] hover:bg-[#FCE7EF] text-[12px] font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(item)}
                            className="px-3 py-1.5 rounded-[10px] bg-red-50 text-red-600 hover:bg-red-100 text-[12px] font-semibold"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
