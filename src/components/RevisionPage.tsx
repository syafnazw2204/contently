import { useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Edit3,
  RefreshCw,
  Send,
} from 'lucide-react';
import { ContentItem } from '../types/content';
import { formatDateId, getStatusBadgeClasses } from '../utils/contentUtils';
import { PlatformIcon } from './PlatformIcon';

interface RevisionPageProps {
  contents: ContentItem[];
  onEdit: (item: ContentItem) => void;
  onResubmit: (item: ContentItem) => void;
  onApproveToSchedule: (item: ContentItem) => void;
  onRequestRevision: (item: ContentItem, note: string) => void;
  onView: (item: ContentItem) => void;
}

export function RevisionPage({
  contents,
  onEdit,
  onResubmit,
  onApproveToSchedule,
  onRequestRevision,
  onView,
}: RevisionPageProps) {
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [revisionNote, setRevisionNote] = useState('');

  const revisionItems = contents.filter((c) => c.status === 'Revisi');
  const pendingReviewItems = contents.filter((c) => c.status === 'Dalam Proses');

  function handleConfirmRevision(item: ContentItem) {
    onRequestRevision(
      item,
      revisionNote.trim() || 'Perlu penyesuaian materi sebelum dijadwalkan.'
    );
    setReviewingId(null);
    setRevisionNote('');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] lg:text-[26px] font-bold tracking-[-0.02em] text-[#1F1A24]">
          Revisi & Pengecekan Konten
        </h1>
        <p className="text-[13px] lg:text-[14px] text-[#7B6974] mt-0.5">
          Kelola perbaikan konten dan lakukan pengecekan kesesuaian sebelum masuk jadwal unggah.
        </p>
      </div>

      {/* Section 1: Konten Perlu Revisi */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] lg:text-[18px] font-bold text-[#1F1A24] flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-[#9333EA]" />
            <span>Daftar Konten Revisi ({revisionItems.length})</span>
          </h2>
        </div>

        {revisionItems.length === 0 ? (
          <div className="bg-white border border-[#F8DCE6] rounded-[18px] p-8 text-center shadow-[0_6px_22px_rgba(225,91,139,0.05)]">
            <CheckCircle2 className="w-9 h-9 text-[#1D8A4E] mx-auto mb-2.5" />
            <p className="text-[14px] font-semibold text-[#1F1A24]">
              Semua konten sudah bersih dari revisi
            </p>
            <p className="text-[13px] text-[#7B6974] mt-1">
              Tidak ada konten yang sedang menunggu perbaikan saat ini.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {revisionItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#F8DCE6] rounded-[18px] p-4 shadow-[0_6px_22px_rgba(225,91,139,0.05)] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onView(item)}
                      className="text-left"
                    >
                      <h3 className="text-[14px] font-bold text-[#1F1A24]">
                        {item.title}
                      </h3>
                      <p className="text-[12px] text-[#7B6974] mt-0.5">
                        Pengajuan revisi:{' '}
                        {formatDateId(item.revisionDate || item.date)}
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

                  <div className="p-3 rounded-[12px] bg-[#FAF5FF] border border-[#E6CCF6] text-[12.5px] text-[#5B21B6]">
                    <span className="font-semibold block mb-0.5">
                      Catatan Revisi:
                    </span>
                    {item.notes || 'Belum ada catatan revisi.'}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="min-h-[44px] px-3 py-2 rounded-[12px] bg-[#FFF0F5] text-[#F43F78] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-4 h-4" />
                      Edit Konten
                    </button>
                    <button
                      type="button"
                      onClick={() => onResubmit(item)}
                      className="min-h-[44px] px-3 py-2 rounded-[12px] bg-[#F43F78] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      Ajukan Ulang
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-white border border-[#F8DCE6] rounded-[18px] shadow-[0_6px_22px_rgba(225,91,139,0.05)] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FFF8FA] border-b border-[#F8E7EE] text-[12px] font-bold text-[#7B6974]">
                    <th className="py-3.5 px-5">Judul Konten</th>
                    <th className="py-3.5 px-4">Tanggal Pengajuan Revisi</th>
                    <th className="py-3.5 px-4">Catatan Revisi</th>
                    <th className="py-3.5 px-4">Status Pengerjaan</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8E7EE]">
                  {revisionItems.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FFF9FB]">
                      <td className="py-4 px-5 max-w-[240px]">
                        <button
                          type="button"
                          onClick={() => onView(item)}
                          className="text-left hover:text-[#F43F78] transition-colors"
                        >
                          <div className="text-[13.5px] font-bold text-[#1F1A24]">
                            {item.title}
                          </div>
                          <div className="text-[12px] text-[#7B6974] inline-flex items-center gap-1 mt-0.5">
                            <PlatformIcon platform={item.platform} className="w-3.5 h-3.5 text-[#F43F78]" />
                            {item.platform} · {item.owner}
                          </div>
                        </button>
                      </td>
                      <td className="py-4 px-4 text-[13px] text-[#352B31] tabular-nums whitespace-nowrap">
                        {formatDateId(item.revisionDate || item.date)}
                      </td>
                      <td className="py-4 px-4 text-[13px] text-[#4F3E49] max-w-[280px]">
                        {item.notes || 'Belum ada catatan revisi.'}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block text-[12px] font-semibold px-3 py-1 rounded-full ${getStatusBadgeClasses(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            className="px-3 py-1.5 rounded-[10px] bg-[#FFF0F5] text-[#F43F78] hover:bg-[#FCE7EF] text-[12px] font-semibold inline-flex items-center gap-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit Konten
                          </button>
                          <button
                            type="button"
                            onClick={() => onResubmit(item)}
                            className="px-3 py-1.5 rounded-[10px] bg-[#F43F78] text-white hover:bg-[#E02D66] text-[12px] font-semibold inline-flex items-center gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Ajukan Ulang
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* Section 2: Antrean Pengecekan Kesesuaian (Dalam Proses) */}
      <section className="space-y-3">
        <div>
          <h2 className="text-[16px] lg:text-[18px] font-bold text-[#1F1A24] flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-[#D97706]" />
            <span>Menunggu Review Kesesuaian ({pendingReviewItems.length})</span>
          </h2>
          <p className="text-[12.5px] text-[#7B6974] mt-0.5">
            Periksa apakah konten sudah sesuai. Jika sesuai, jadwalkan upload ke kalender; jika belum, kembalikan untuk revisi.
          </p>
        </div>

        {pendingReviewItems.length === 0 ? (
          <div className="bg-white border border-[#F8DCE6] rounded-[18px] p-6 text-center text-[13px] text-[#7B6974]">
            Tidak ada konten yang sedang menunggu review saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {pendingReviewItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#F8DCE6] rounded-[18px] p-4 shadow-[0_6px_22px_rgba(225,91,139,0.05)] space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onView(item)}
                        className="text-[14px] font-bold text-[#1F1A24] hover:text-[#F43F78] text-left"
                      >
                        {item.title}
                      </button>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${getStatusBadgeClasses(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#7B6974] mt-1">
                      {item.platform} · Target tayang {formatDateId(item.date)} ({item.time} WIB) · PJ: {item.owner}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewingId((prev) => (prev === item.id ? null : item.id));
                        setRevisionNote('');
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-[11px] bg-[#F5EBFB] text-[#9333EA] hover:bg-[#EBD9F8] text-[12.5px] font-semibold"
                    >
                      Belum Sesuai (Revisi)
                    </button>
                    <button
                      type="button"
                      onClick={() => onApproveToSchedule(item)}
                      className="min-h-[40px] px-3.5 py-2 rounded-[11px] bg-[#F43F78] text-white hover:bg-[#E02D66] text-[12.5px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      Sesuai & Jadwalkan
                    </button>
                  </div>
                </div>

                {reviewingId === item.id && (
                  <div className="pt-3 border-t border-[#F8E7EE] space-y-2.5">
                    <label
                      htmlFor={`rev-note-${item.id}`}
                      className="block text-[12px] font-semibold text-[#1F1A24]"
                    >
                      Catatan Perbaikan untuk Penanggung Jawab
                    </label>
                    <textarea
                      id={`rev-note-${item.id}`}
                      rows={2}
                      value={revisionNote}
                      onChange={(e) => setRevisionNote(e.target.value)}
                      placeholder="Tuliskan bagian yang perlu diperbaiki..."
                      className="w-full px-3 py-2 rounded-[11px] border border-[#F8DCE6] text-[13px] focus:outline-none focus:border-[#F43F78]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReviewingId(null)}
                        className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[#F8DCE6] text-[12px] font-semibold text-[#624E5B]"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmRevision(item)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[#9333EA] text-white text-[12px] font-semibold"
                      >
                        Kirim ke Revisi
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
