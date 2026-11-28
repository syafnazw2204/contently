import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Bell, CheckCircle2, RotateCcw, Upload, User } from 'lucide-react';
import { UserSettings } from '../types/content';

interface SettingsPageProps {
  settings: UserSettings;
  onSaveSettings: (next: UserSettings) => void;
  onResetDemoData: () => void;
}

export function SettingsPage({
  settings,
  onSaveSettings,
  onResetDemoData,
}: SettingsPageProps) {
  const [form, setForm] = useState<UserSettings>(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  function handleAvatarUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, avatarUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSaveSettings({
      ...form,
      name: form.name.trim() || 'Syafna',
      email: form.email.trim() || 'syafnazw@gmail.com',
    });
  }

  const initial = (form.name.trim()[0] || 'S').toUpperCase();

  return (
    <div className="space-y-5 max-w-[820px]">
      <div>
        <h1 className="text-[22px] lg:text-[26px] font-bold tracking-[-0.02em] text-[#1F1A24]">
          Pengaturan Akun
        </h1>
        <p className="text-[13px] lg:text-[14px] text-[#7B6974] mt-0.5">
          Kelola profil pengguna, foto avatar, preferensi notifikasi, dan tampilan.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#F8DCE6] rounded-[18px] p-4 sm:p-6 shadow-[0_6px_22px_rgba(225,91,139,0.05)] space-y-6"
      >
        {/* Profile Photo */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-[#F8E7EE]">
          {form.avatarUrl ? (
            <img
              src={form.avatarUrl}
              alt={form.name}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-full object-cover border-2 border-[#FCE7EF]"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FCE7EF] to-[#F8B8CE] flex items-center justify-center text-[#C8275D] font-extrabold text-[26px] border-2 border-white ring-1 ring-[#F8DCE6]">
              {initial}
            </div>
          )}

          <div className="space-y-2">
            <div className="text-[14px] font-bold text-[#1F1A24] flex items-center gap-2">
              <User className="w-4 h-4 text-[#F43F78]" />
              Foto Profil
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="min-h-[40px] px-3.5 py-2 rounded-[11px] bg-[#FFF0F5] text-[#F43F78] hover:bg-[#FCE7EF] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Unggah Foto
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              {form.avatarUrl && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, avatarUrl: '' }))}
                  className="min-h-[40px] px-3 py-2 rounded-[11px] border border-[#F8DCE6] text-[12.5px] font-semibold text-[#624E5B]"
                >
                  Gunakan Inisial
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Account Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
            >
              Nama Pengguna
            </label>
            <input
              id="settings-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] text-[14px] focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
            />
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="block text-[13px] font-semibold text-[#1F1A24] mb-1.5"
            >
              Email
            </label>
            <input
              id="settings-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[12px] border border-[#F8DCE6] text-[14px] focus:outline-none focus:border-[#F43F78] focus:ring-2 focus:ring-[#FCE7EF]"
            />
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="pt-4 border-t border-[#F8E7EE] space-y-3">
          <div className="text-[14px] font-bold text-[#1F1A24] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#F43F78]" />
            Preferensi Notifikasi & Tampilan
          </div>

          {[
            {
              key: 'notifySchedule' as const,
              title: 'Pengingat Jadwal Publikasi',
              desc: 'Terima pemberitahuan saat jadwal unggah konten mendekati waktu tayang.',
            },
            {
              key: 'notifyRevision' as const,
              title: 'Notifikasi Revisi Konten',
              desc: 'Beritahu ketika ada konten yang membutuhkan perbaikan atau pengajuan ulang.',
            },
            {
              key: 'notifyDigest' as const,
              title: 'Ringkasan Aktivitas Harian',
              desc: 'Catat riwayat perubahan status konten secara otomatis di dasbor.',
            },
            {
              key: 'compactView' as const,
              title: 'Tampilan Kartu Ringkas',
              desc: 'Sesuaikan jarak tampilan daftar agar lebih padat di layar kecil.',
            },
          ].map((pref) => (
            <label
              key={pref.key}
              className="flex items-center justify-between gap-4 p-3 rounded-[14px] bg-[#FFFAFB] border border-[#F8E7EE] cursor-pointer"
            >
              <div>
                <div className="text-[13.5px] font-semibold text-[#1F1A24]">
                  {pref.title}
                </div>
                <div className="text-[12px] text-[#7B6974]">{pref.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={form[pref.key]}
                onChange={(e) =>
                  setForm((p) => ({ ...p, [pref.key]: e.target.checked }))
                }
                className="w-5 h-5 accent-[#F43F78] rounded cursor-pointer shrink-0"
              />
            </label>
          ))}
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-[#F8E7EE] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-[12px] border border-[#F8DCE6] text-[#7B6974] hover:text-[#F43F78] hover:border-[#F8B8CE] text-[13px] font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Data Awal
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#F43F78] hover:bg-[#E02D66] text-white text-[13px] font-semibold transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
