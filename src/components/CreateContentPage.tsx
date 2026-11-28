import { FormEvent, useEffect, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  FileEdit,
  GitBranch,
  Send,
} from 'lucide-react';
import {
  ContentItem,
  ContentStatus,
  ContentType,
  Platform,
} from '../types/content';
import { ALL_PLATFORMS, getFlowchartStepIndex } from '../utils/contentUtils';

interface CreateContentPageProps {
  editingItem: ContentItem | null;
  defaultDate: string;
  defaultOwner: string;
  onSave: (
    payload: Omit<ContentItem, 'id' | 'updatedAt'>,
    editingId?: number
  ) => void;
  onCancel: () => void;
}

const CONTENT_TYPES: ContentType[] = [
  'Informasi',
  'Edukasi',
  'Promosi',
  'Berita',
  'Hiburan',
];

const WORKFLOW_STEPS = [
  '1. Topik & Jadwal',
  '2. Buat Konten',
  '3. Review Kesesuaian',
  '4. Jadwal Kalender',
  '5. Selesai Unggah',
];

export function CreateContentPage({
  editingItem,
  defaultDate,
  defaultOwner,
  onSave,
  onCancel,
}: CreateContentPageProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ContentType>('Informasi');
  const [platform, setPlatform] = useState<Platform>('Instagram');
  const [date, setDate] = useState(defaultDate || '2026-12-23');
  const [time, setTime] = useState('10:00');
  const [owner, setOwner] = useState(defaultOwner);
  const [status, setStatus] = useState<ContentStatus>('Draft');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (editingItem) {
      setTitle(editingItem.title);
      setDescription(editingItem.description);
      setType(editingItem.type);
      setPlatform(editingItem.platform);
      setDate(editingItem.date);
      setTime(editingItem.time);
      setOwner(editingItem.owner);
      setStatus(editingItem.status);
      setNotes(editingItem.notes);
    } else {
      setTitle('');
      setDescription('');
      setType('Informasi');
      setPlatform('Instagram');
      setDate(defaultDate || '2026-12-23');
      setTime('10:00');
      setOwner(defaultOwner);
      setStatus('Draft');
      setNotes('');
    }
    setErrorMsg('');
  }, [editingItem, defaultDate, defaultOwner]);

  function submitWithStatus(targetStatus: ContentStatus) {
    if (!title.trim()) {
      setErrorMsg('Judul konten wajib diisi.');
      return;
    }
    if (!date) {
      setErrorMsg('Tanggal publikasi wajib diisi.');
      return;
    }
    setErrorMsg('');
    onSave(
      {
        title: title.trim(),
        description: description.trim(),
        type,
        platform,
        date,
        time: time || '10:00',
        owner: owner.trim() || defaultOwner,
        status: targetStatus,
        notes: notes.trim(),
        revisionDate:
          targetStatus === 'Revisi'
            ? new Date().toISOString().slice(0, 10)
            : editingItem?.revisionDate,
      },
      editingItem?.id
    );
  }

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    submitWithStatus(editingItem ? status : 'Dalam Proses');
  }

  const activeStepIdx = getFlowchartStepIndex(status);

  return (
    <div className="space-y-5 max-w-[900px]">
      <div>
        <h1 className="text-[22px] lg:text-[26px] font-bold tracking-[-0.02em] text-[#1F1A24]">
          {editingItem ? 'Edit Konten' : 'Buat Konten Baru'}
        </h1>
        <p className="text-[13px] lg:text-[14px] text-[#7B6974] mt-0.5">
          {editingItem
            ? 'Perbarui detail, jadwal, atau catatan revisi konten sebelum diajukan kembali.'
            : 'Rencanakan ide, lengkapi brief, dan tentukan jadwal publikasi konten.'}
        </p>
      </div>

      {/* Flowchart Progress Strip */}
      <div className="bg-white border border-[#F8DCE6] rounded-[18px] p-4 shadow-[0_6px_22px_rgba(225,91,139,0.05)]">
        <div className="flex items-center gap-2 mb-3 text-[13px] font-bold text-[#1F1A24]">
          <GitBranch className="w-4 h-4 text-[#F43F78]" />
          <span>Alur Kerja Penjadwalan Konten</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {WORKFLOW_STEPS.map((step, idx) => {
            const reached = idx <= activeStepIdx;
            return (
              <div
                key={step}
                className={`px-3 py-2 rounded-[12px] text-[12px] font-semibold border transition-colors ${
                  reached
                    ? 'bg-[#FCE7EF] border-[#F8B8CE] text-[#C8275D]'
                    : 'bg-[#FFF9FB] border-[#F8E7EE] text-[#8E7985]'
                }`}
              >
                {step}
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white border border-[#F8DCE6] rounded-[18px] p-4 sm:p-6 shadow-[0_6px_22px_rgba(225,91,139,0.05)]">
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-[12px] bg-red-50 border border-red-200 text-red-700 text-[13px] font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="content-title"
                className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
              >
                Judul Konten *
              </label>
              <input
                id="content-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Konferensi Pers Program Kerja 2027"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] bg-white text-[14px] text-[#1F1A24] placeholder:text-[#A3919C] focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="content-desc"
                className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
              >
                Deskripsi / Brief Konten
              </label>
              <textarea
                id="content-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan pesan utama, target audiens, dan konsep visual konten..."
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] bg-white text-[14px] text-[#1F1A24] placeholder:text-[#A3919C] focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
              />
            </div>

            <div>
              <label
                htmlFor="content-type"
                className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
              >
                Jenis Konten
              </label>
              <select
                id="content-type"
                value={type}
                onChange={(e) => setType(e.target.value as ContentType)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] bg-white text-[14px] text-[#1F1A24] focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
              >
                {CONTENT_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="content-platform"
                className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
              >
                Platform Publikasi
              </label>
              <select
                id="content-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] bg-white text-[14px] text-[#1F1A24] focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
              >
                {ALL_PLATFORMS.map((plat) => (
                  <option key={plat} value={plat}>
                    {plat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="content-date"
                className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
              >
                Tanggal Publikasi *
              </label>
              <input
                id="content-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] bg-white text-[14px] text-[#1F1A24] tabular-nums focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
              />
            </div>

            <div>
              <label
                htmlFor="content-time"
                className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
              >
                Jam Publikasi (WIB)
              </label>
              <input
                id="content-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] bg-white text-[14px] text-[#1F1A24] tabular-nums focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
              />
            </div>

            <div>
              <label
                htmlFor="content-owner"
                className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
              >
                Penanggung Jawab
              </label>
              <input
                id="content-owner"
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Nama penanggung jawab"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] bg-white text-[14px] text-[#1F1A24] focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
              />
            </div>

            {editingItem && (
              <div>
                <label
                  htmlFor="content-status"
                  className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
                >
                  Status Konten
                </label>
                <select
                  id="content-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ContentStatus)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] bg-white text-[14px] text-[#1F1A24] focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
                >
                  <option value="Draft">Draft</option>
                  <option value="Dalam Proses">Dalam Proses</option>
                  <option value="Terjadwal">Terjadwal</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Revisi">Revisi</option>
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor="content-notes"
                className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
              >
                Catatan Tambahan
              </label>
              <textarea
                id="content-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tambahkan catatan produksi, referensi desain, atau keterangan revisi..."
                className="w-full px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] bg-white text-[14px] text-[#1F1A24] placeholder:text-[#A3919C] focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#F8E7EE] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
            {editingItem && (
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] px-4 py-2.5 rounded-[12px] border border-[#F8DCE6] text-[#624E5B] text-[13px] font-semibold hover:bg-[#FFF8FA] transition-colors"
              >
                Batal
              </button>
            )}

            <button
              type="button"
              onClick={() => submitWithStatus('Draft')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[12px] bg-[#FFF0F5] border border-[#F8DCE6] text-[#F43F78] text-[13px] font-semibold hover:bg-[#FCE7EF] transition-colors"
            >
              <FileEdit className="w-4 h-4" />
              Simpan Draft
            </button>

            {editingItem ? (
              <>
                <button
                  type="button"
                  onClick={() => submitWithStatus('Terjadwal')}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[12px] bg-[#FCE7EF] text-[#C8275D] text-[13px] font-semibold hover:bg-[#F8B8CE]/60 transition-colors"
                >
                  <CalendarCheck className="w-4 h-4" />
                  Jadwalkan Upload
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#F43F78] hover:bg-[#E02D66] text-white text-[13px] font-semibold transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Simpan Perubahan
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => submitWithStatus('Dalam Proses')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#F43F78] hover:bg-[#E02D66] text-white text-[13px] font-semibold transition-colors"
              >
                <Send className="w-4 h-4" />
                Ajukan untuk Review
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
