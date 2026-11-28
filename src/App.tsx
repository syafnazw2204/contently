import { useEffect, useState } from 'react';
import { CheckCircle2, Trash2, X } from 'lucide-react';
import { CalendarPage } from './components/CalendarPage';
import { ContentDetailModal } from './components/ContentDetailModal';
import { ContentListPage } from './components/ContentListPage';
import { CreateContentPage } from './components/CreateContentPage';
import { DashboardHome } from './components/DashboardHome';
import { Header } from './components/Header';
import { RevisionPage } from './components/RevisionPage';
import { SettingsPage } from './components/SettingsPage';
import { Sidebar } from './components/Sidebar';
import { StatsPage } from './components/StatsPage';
import {
  DEFAULT_SETTINGS,
  SEED_ACTIVITIES,
  SEED_CONTENTS,
  SEED_NOTIFICATIONS,
} from './data/seedData';
import {
  ActivityItem,
  ContentItem,
  NotificationItem,
  PageId,
  UserSettings,
} from './types/content';
import { currentTimeLabel } from './utils/contentUtils';

const STORAGE_KEYS = {
  contents: 'contently_contents_v1',
  activities: 'contently_activities_v1',
  notifications: 'contently_notifications_v1',
  settings: 'contently_settings_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [contents, setContents] = useState<ContentItem[]>(() =>
    readStorage(STORAGE_KEYS.contents, SEED_CONTENTS)
  );
  const [activities, setActivities] = useState<ActivityItem[]>(() =>
    readStorage(STORAGE_KEYS.activities, SEED_ACTIVITIES)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage(STORAGE_KEYS.notifications, SEED_NOTIFICATIONS)
  );
  const [settings, setSettings] = useState<UserSettings>(() =>
    readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );

  const [activePage, setActivePage] = useState<PageId>('home');
  const [monthCursor, setMonthCursor] = useState<Date>(() => new Date(2026, 11, 1));
  const [selectedDate, setSelectedDate] = useState<string>('2026-12-16');
  const [createDefaultDate, setCreateDefaultDate] = useState<string>('2026-12-23');
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [detailItem, setDetailItem] = useState<ContentItem | null>(null);
  const [pendingDeleteItem, setPendingDeleteItem] = useState<ContentItem | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.contents, JSON.stringify(contents));
    } catch {
      // Ignore storage quota errors
    }
  }, [contents]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
    } catch {
      // Ignore storage quota errors
    }
  }, [activities]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.notifications,
        JSON.stringify(notifications)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  function showToast(msg: string) {
    setToastMsg(msg);
  }

  function pushActivity(text: string, contentId?: number) {
    const newAct: ActivityItem = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: currentTimeLabel(),
      text,
      contentId,
    };
    setActivities((prev) => [newAct, ...prev].slice(0, 12));
  }

  function pushNotification(
    title: string,
    message: string,
    targetPage?: PageId,
    contentId?: number
  ) {
    if (!settings.notifyDigest && targetPage !== 'revision') return;
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      message,
      time: `${currentTimeLabel()} WIB`,
      read: false,
      targetPage,
      contentId,
    };
    setNotifications((prev) => [newNotif, ...prev].slice(0, 12));
  }

  function navigate(page: PageId) {
    if (page !== 'create') {
      setEditingItem(null);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleChangeMonth(delta: number) {
    setMonthCursor(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1)
    );
  }

  function handleChangeYear(year: number) {
    setMonthCursor((prev) => new Date(year, prev.getMonth(), 1));
  }

  function handleCreateForDate(dateKey: string) {
    setEditingItem(null);
    setCreateDefaultDate(dateKey);
    setActivePage('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSaveContent(
    payload: Omit<ContentItem, 'id' | 'updatedAt'>,
    editingId?: number
  ) {
    const nowIso = new Date().toISOString();
    if (editingId) {
      setContents((prev) =>
        prev.map((c) =>
          c.id === editingId ? { ...c, ...payload, updatedAt: nowIso } : c
        )
      );
      pushActivity(`Konten “${payload.title}” telah diperbarui.`, editingId);
      pushNotification(
        'Konten Diperbarui',
        `“${payload.title}” berhasil disimpan dengan status ${payload.status}.`,
        payload.status === 'Revisi' ? 'revision' : 'content',
        editingId
      );
      showToast('Perubahan konten berhasil disimpan.');
    } else {
      const newId = Date.now();
      const created: ContentItem = {
        ...payload,
        id: newId,
        updatedAt: nowIso,
      };
      setContents((prev) => [created, ...prev]);
      pushActivity(
        payload.status === 'Terjadwal'
          ? `Jadwal “${payload.title}” berhasil dibuat.`
          : `Konten “${payload.title}” ditambahkan (${payload.status}).`,
        newId
      );
      pushNotification(
        payload.status === 'Draft' ? 'Draft Tersimpan' : 'Menunggu Review',
        `“${payload.title}” telah ditambahkan ke Daftar Konten.`,
        payload.status === 'Dalam Proses' ? 'revision' : 'content',
        newId
      );
      showToast(
        payload.status === 'Draft'
          ? 'Draft konten berhasil disimpan.'
          : 'Konten berhasil diajukan untuk review.'
      );
    }
    setEditingItem(null);
    setSelectedDate(payload.date);
    setActivePage('content');
  }

  function handleEditContent(item: ContentItem) {
    setEditingItem(item);
    setActivePage('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleConfirmDelete(item: ContentItem) {
    setContents((prev) => prev.filter((c) => c.id !== item.id));
    pushActivity(`Konten “${item.title}” telah dihapus.`);
    setPendingDeleteItem(null);
    showToast('Konten berhasil dihapus.');
  }

  function handleResubmit(item: ContentItem) {
    setContents((prev) =>
      prev.map((c) =>
        c.id === item.id
          ? {
              ...c,
              status: 'Dalam Proses',
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
    pushActivity(
      `Konten “${item.title}” diajukan ulang untuk diperiksa kembali.`,
      item.id
    );
    pushNotification(
      'Pengajuan Ulang Revisi',
      `“${item.title}” kembali masuk tahap pengecekan.`,
      'revision',
      item.id
    );
    showToast('Konten diajukan ulang untuk review.');
  }

  function handleSubmitForReview(item: ContentItem) {
    setContents((prev) =>
      prev.map((c) =>
        c.id === item.id
          ? {
              ...c,
              status: 'Dalam Proses',
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
    pushActivity(`Konten “${item.title}” diajukan untuk review.`, item.id);
    showToast('Konten masuk tahap review.');
  }

  function handleApproveToSchedule(item: ContentItem) {
    setContents((prev) =>
      prev.map((c) =>
        c.id === item.id
          ? {
              ...c,
              status: 'Terjadwal',
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
    pushActivity(
      `Jadwal “${item.title}” disetujui dan masuk kalender.`,
      item.id
    );
    pushNotification(
      'Jadwal Upload Disetujui',
      `“${item.title}” dijadwalkan tayang sesuai kalender.`,
      'calendar',
      item.id
    );
    showToast('Konten disetujui dan dijadwalkan ke kalender.');
  }

  function handleRequestRevision(item: ContentItem, note: string) {
    const todayIso = new Date().toISOString().slice(0, 10);
    setContents((prev) =>
      prev.map((c) =>
        c.id === item.id
          ? {
              ...c,
              status: 'Revisi',
              notes: note,
              revisionDate: todayIso,
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
    pushActivity(`Konten “${item.title}” masuk tahap revisi.`, item.id);
    pushNotification(
      'Permintaan Revisi',
      `“${item.title}” membutuhkan perbaikan: ${note}`,
      'revision',
      item.id
    );
    showToast('Konten dipindahkan ke daftar revisi.');
  }

  function handleMarkCompleted(item: ContentItem) {
    setContents((prev) =>
      prev.map((c) =>
        c.id === item.id
          ? {
              ...c,
              status: 'Selesai',
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
    pushActivity(
      `Konten “${item.title}” telah diunggah dan selesai.`,
      item.id
    );
    showToast('Konten ditandai selesai dipublikasikan.');
  }

  function handleNotificationClick(notif: NotificationItem) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    if (notif.contentId) {
      const found = contents.find((c) => c.id === notif.contentId);
      if (found) {
        setDetailItem(found);
        return;
      }
    }
    if (notif.targetPage) {
      navigate(notif.targetPage);
    }
  }

  function handleResetDemoData() {
    setContents(SEED_CONTENTS);
    setActivities(SEED_ACTIVITIES);
    setNotifications(SEED_NOTIFICATIONS);
    setSettings(DEFAULT_SETTINGS);
    setSelectedDate('2026-12-16');
    setMonthCursor(new Date(2026, 11, 1));
    showToast('Data awal Contently berhasil dipulihkan.');
  }

  const revisionCount = contents.filter((c) => c.status === 'Revisi').length;

  return (
    <div className="min-h-screen bg-[#FFFAFB] text-[#1F1A24] flex flex-col lg:flex-row">
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        onLogout={() =>
          showToast(`Sesi ${settings.name} tersimpan otomatis di perangkat ini.`)
        }
        mobileDrawerOpen={mobileDrawerOpen}
        onCloseMobileDrawer={() => setMobileDrawerOpen(false)}
        revisionCount={revisionCount}
      />

      <div className="flex-1 lg:ml-[228px] min-w-0 flex flex-col">
        <div className="w-full max-w-[1440px] mx-auto lg:px-7 lg:pt-7 pb-[82px] lg:pb-10">
          <Header
            settings={settings}
            notifications={notifications}
            onMarkAllRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onNotificationClick={handleNotificationClick}
            onNavigate={navigate}
            onOpenMobileMenu={() => setMobileDrawerOpen(true)}
            onLogout={() =>
              showToast(`Sesi ${settings.name} tersimpan otomatis di perangkat ini.`)
            }
          />

          <main className="px-4 pt-3 lg:px-0 lg:pt-0">
            {activePage === 'home' && (
              <DashboardHome
                contents={contents}
                activities={activities}
                settings={settings}
                monthCursor={monthCursor}
                selectedDate={selectedDate}
                onChangeMonth={handleChangeMonth}
                onSelectDate={setSelectedDate}
                onNavigate={navigate}
                onViewContent={(item) => setDetailItem(item)}
                onEditContent={handleEditContent}
                onDeleteContent={(item) => setPendingDeleteItem(item)}
                onCreateForDate={handleCreateForDate}
              />
            )}

            {activePage === 'calendar' && (
              <CalendarPage
                contents={contents}
                monthCursor={monthCursor}
                selectedDate={selectedDate}
                onChangeMonth={handleChangeMonth}
                onChangeYear={handleChangeYear}
                onSelectDate={setSelectedDate}
                onCreateForDate={handleCreateForDate}
                onViewContent={(item) => setDetailItem(item)}
              />
            )}

            {activePage === 'create' && (
              <CreateContentPage
                editingItem={editingItem}
                defaultDate={createDefaultDate}
                defaultOwner={settings.name}
                onSave={handleSaveContent}
                onCancel={() => {
                  setEditingItem(null);
                  navigate('content');
                }}
              />
            )}

            {activePage === 'content' && (
              <ContentListPage
                contents={contents}
                onCreateNew={() => handleCreateForDate(selectedDate)}
                onView={(item) => setDetailItem(item)}
                onEdit={handleEditContent}
                onDelete={(item) => setPendingDeleteItem(item)}
              />
            )}

            {activePage === 'revision' && (
              <RevisionPage
                contents={contents}
                onEdit={handleEditContent}
                onResubmit={handleResubmit}
                onApproveToSchedule={handleApproveToSchedule}
                onRequestRevision={handleRequestRevision}
                onView={(item) => setDetailItem(item)}
              />
            )}

            {activePage === 'stats' && <StatsPage contents={contents} />}

            {activePage === 'settings' && (
              <SettingsPage
                settings={settings}
                onSaveSettings={(next) => {
                  setSettings(next);
                  showToast('Pengaturan akun berhasil disimpan.');
                }}
                onResetDemoData={handleResetDemoData}
              />
            )}
          </main>
        </div>
      </div>

      {/* Content Detail Modal / Bottom Sheet */}
      <ContentDetailModal
        item={detailItem}
        onClose={() => setDetailItem(null)}
        onEdit={handleEditContent}
        onDelete={handleConfirmDelete}
        onResubmit={handleResubmit}
        onSubmitForReview={handleSubmitForReview}
        onApproveToSchedule={handleApproveToSchedule}
        onRequestRevision={handleRequestRevision}
        onMarkCompleted={handleMarkCompleted}
      />

      {/* Delete Confirmation Modal */}
      {pendingDeleteItem && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1F1A24]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setPendingDeleteItem(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[420px] bg-white rounded-t-[24px] sm:rounded-[20px] border border-[#F8DCE6] p-5 shadow-xl space-y-4 pb-safe"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={() => setPendingDeleteItem(null)}
                aria-label="Tutup"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full bg-[#FFF0F5] text-[#F43F78]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h3 className="text-[17px] font-bold text-[#1F1A24]">
                Hapus Konten?
              </h3>
              <p className="text-[13.5px] text-[#6E5C67] mt-1 leading-relaxed">
                Konten{' '}
                <strong className="text-[#1F1A24]">
                  “{pendingDeleteItem.title}”
                </strong>{' '}
                akan dihapus dari daftar dan kalender publikasi.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteItem(null)}
                className="min-h-[44px] px-4 py-2 rounded-[12px] border border-[#F8DCE6] text-[13px] font-semibold text-[#624E5B]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDelete(pendingDeleteItem)}
                className="min-h-[44px] px-4 py-2 rounded-[12px] bg-red-600 hover:bg-red-700 text-white text-[13px] font-semibold"
              >
                Ya, Hapus Konten
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-[72px] lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 bg-[#1F1A24] text-white px-4 py-3 rounded-[14px] shadow-[0_12px_30px_rgba(31,26,36,0.22)] flex items-center gap-2.5 sm:max-w-[380px]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F8B8CE] shrink-0" />
          <span className="text-[13px] font-medium leading-snug">{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
