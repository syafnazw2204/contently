import { useState } from 'react';
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Edit3,
  RefreshCw,
  Send,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { ContentItem } from '../types/content';
import {
  formatDateId,
  getFlowchartStepIndex,
  getStatusBadgeClasses,
} from '../utils/contentUtils';
import { PlatformIcon } from './PlatformIcon';

interface ContentDetailModalProps {
  item: ContentItem | null;
  onClose: () => void;
  onEdit: (item: ContentItem) => void;
  onDelete: (item: ContentItem) => void;
  onResubmit: (item: ContentItem) => void;
  onSubmitForReview: (item: ContentItem) => void;
  onApproveToSchedule: (item: ContentItem) => void;
  onRequestRevision: (item: ContentItem, note: string) => void;
  onMarkCompleted: (item: ContentItem) => void;
}

const FLOWCHART_LABELS = [
  'Topik & Jadwal',
  'Buat Konten',
  'Cek Kesesuaian',
  'Jadwal Upload',
  'Selesai',
];

export function ContentDetailModal({
  item,
  onClose,
  onEdit,
  onDelete,
  onResubmit,
  onSubmitForReview,
  onApproveToSchedule,
  onRequestRevision,
  onMarkCompleted,
}: ContentDetailModalProps) {
  const [askRevision, setAskRevision] = useState(false);
  const [revNote, setRevNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!item) return null;

  const activeStep = getFlowchartStepIndex(item.status);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1F1A24]/40 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[560px] bg-white rounded-t-[26px] sm:rounded-[22px] border border-[#F8DCE6] shadow-[0_24px_60px_rgba(31,26,36,0.2)] max-h-[88vh] flex flex-col overflow-hidden"
      >
        {/* Mobile drag affordance */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#F8DCE6]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-3 sm:pt-5 pb-4 border-b border-[#F8E7EE]">
          <div className="min-w-0">
            <span
              className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full mb-2 ${getStatusBadgeClasses(
                item.status
              )}`}
            >
              {item.status}
            </span>
            <h2
              id="detail-modal-title"
              className="text-[18px] font-bold text-[#1F1A24] leading-snug"
            >
              {item.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-[#FFF0F5] text-[#F43F78] hover:bg-[#FCE7EF] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 overflow-y-auto space-y-4">
          {/* Flowchart Progress */}
          <div className="p-3 rounded-[14px] bg-[#FFFAFB] border border-[#F8E7EE]">
            <p className="text-[11.5px] font-bold text-[#7B6974] mb-2">
              Tahap Alur Kerja
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {FLOWCHART_LABELS.map((lbl, idx) => (
                <div key={lbl} className="text-center">
                  <div
                    className={`h-1.5 rounded-full mb-1 ${
                      idx <= activeStep ? 'bg-[#F43F78]' : 'bg-[#F8E7EE]'
                    }`}
                  />
                  <span
                    className={`text-[10px] leading-tight block ${
                      idx <= activeStep
                        ? 'font-bold text-[#C8275D]'
                        : 'text-[#8E7985]'
                    }`}
                  >
                    {lbl}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-[12px] font-bold text-[#7B6974] mb-1">
              Deskripsi / Brief
            </h3>
            <p className="text-[13.5px] text-[#352B31] leading-relaxed">
              {item.description || 'Belum ada deskripsi singkat untuk konten ini.'}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-[14px] bg-[#FFF8FA] border border-[#F8E7EE] text-[13px]">
            <div className="flex items-center gap-2 text-[#352B31]">
              <PlatformIcon platform={item.platform} className="w-4 h-4 text-[#F43F78]" />
              <span>
                <strong className="font-semibold">{item.platform}</strong> · {item.type}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#352B31]">
              <User className="w-4 h-4 text-[#F43F78]" />
              <span>PJ: {item.owner || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-[#352B31] tabular-nums">
              <Calendar className="w-4 h-4 text-[#F43F78]" />
              <span>{formatDateId(item.date)}</span>
            </div>
            <div className="flex items-center gap-2 text-[#352B31] tabular-nums">
              <Clock className="w-4 h-4 text-[#F43F78]" />
              <span>{item.time} WIB</span>
            </div>
          </div>

          {/* Notes */}
          {item.notes && (
            <div className="p-3.5 rounded-[14px] bg-[#FFF5F8] border border-[#F8DCE6]">
              <div className="text-[12px] font-bold text-[#C8275D] mb-1">
                Catatan
              </div>
              <p className="text-[13px] text-[#4F3E49] leading-relaxed">
                {item.notes}
              </p>
            </div>
          )}

          {/* Revision Request Inline Box */}
          {askRevision && (
            <div className="p-3.5 rounded-[14px] bg-[#FAF5FF] border border-[#E6CCF6] space-y-2.5">
              <label
                htmlFor="modal-rev-note"
                className="block text-[12px] font-bold text-[#6B21A8]"
              >
                Catatan Revisi
              </label>
              <textarea
                id="modal-rev-note"
                rows={2}
                value={revNote}
                onChange={(e) => setRevNote(e.target.value)}
                placeholder="Jelaskan bagian konten yang perlu diperbaiki..."
                className="w-full px-3 py-2 rounded-[10px] border border-[#E6CCF6] bg-white text-[13px] focus:outline-none focus:border-[#9333EA]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAskRevision(false)}
                  className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[#E6CCF6] text-[12px] font-semibold text-[#6B21A8]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRequestRevision(
                      item,
                      revNote.trim() || 'Perlu perbaikan materi konten.'
                    );
                    setAskRevision(false);
                    setRevNote('');
                    onClose();
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[#9333EA] text-white text-[12px] font-semibold"
                >
                  Kirim Revisi
                </button>
              </div>
            </div>
          )}

          {/* Delete Confirmation */}
          {confirmDelete && (
            <div className="p-3.5 rounded-[14px] bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <span className="text-[12.5px] font-semibold text-red-700">
                Yakin ingin menghapus konten ini secara permanen?
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-1.5 rounded-[9px] bg-white border border-red-200 text-[12px] font-semibold text-red-700"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(item);
                    setConfirmDelete(false);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-[9px] bg-red-600 text-white text-[12px] font-semibold"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-[#F8E7EE] bg-[#FFFAFB] flex flex-wrap items-center justify-between gap-2 pb-safe">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(item);
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-[11px] bg-[#FFF0F5] text-[#F43F78] hover:bg-[#FCE7EF] text-[13px] font-semibold inline-flex items-center gap-1.5"
            >
              <Edit3 className="w-4 h-4" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-[42px] px-3.5 py-2 rounded-[11px] bg-red-50 text-red-600 hover:bg-red-100 text-[13px] font-semibold inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              Hapus
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {item.status === 'Draft' && (
              <button
                type="button"
                onClick={() => {
                  onSubmitForReview(item);
                  onClose();
                }}
                className="min-h-[42px] px-4 py-2 rounded-[11px] bg-[#F43F78] text-white text-[13px] font-semibold inline-flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                Ajukan Review
              </button>
            )}

            {item.status === 'Dalam Proses' && (
              <>
                <button
                  type="button"
                  onClick={() => setAskRevision(true)}
                  className="min-h-[42px] px-3.5 py-2 rounded-[11px] bg-[#F5EBFB] text-[#9333EA] text-[13px] font-semibold inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4" />
                  Minta Revisi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApproveToSchedule(item);
                    onClose();
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-[11px] bg-[#F43F78] text-white text-[13px] font-semibold inline-flex items-center gap-1.5"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Jadwalkan
                </button>
              </>
            )}

            {item.status === 'Revisi' && (
              <button
                type="button"
                onClick={() => {
                  onResubmit(item);
                  onClose();
                }}
                className="min-h-[42px] px-4 py-2 rounded-[11px] bg-[#F43F78] text-white text-[13px] font-semibold inline-flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                Ajukan Ulang
              </button>
            )}

            {item.status === 'Terjadwal' && (
              <button
                type="button"
                onClick={() => {
                  onMarkCompleted(item);
                  onClose();
                }}
                className="min-h-[42px] px-4 py-2 rounded-[11px] bg-[#1D8A4E] text-white text-[13px] font-semibold inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Tandai Selesai Unggah
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
