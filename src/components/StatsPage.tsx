import { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { ContentItem } from '../types/content';
import { ALL_PLATFORMS } from '../utils/contentUtils';
import { PlatformIcon } from './PlatformIcon';

interface StatsPageProps {
  contents: ContentItem[];
}

export function StatsPage({ contents }: StatsPageProps) {
  const [chartMode, setChartMode] = useState<'mingguan' | 'bulanan'>('mingguan');

  const total = contents.length;
  const published = contents.filter((c) => c.status === 'Selesai').length;
  const scheduled = contents.filter((c) => c.status === 'Terjadwal').length;
  const revision = contents.filter((c) => c.status === 'Revisi').length;

  const kpis = [
    { label: 'Total Konten Dibuat', value: total, icon: FileText },
    { label: 'Berhasil Dipublikasikan', value: published, icon: CheckCircle2 },
    { label: 'Konten Terjadwal', value: scheduled, icon: Calendar },
    { label: 'Sedang Direvisi', value: revision, icon: RefreshCw },
  ];

  const chartSeries = useMemo(() => {
    if (chartMode === 'mingguan') {
      const w = [0, 0, 0, 0];
      contents.forEach((c) => {
        const day = Number(c.date.split('-')[2]) || 1;
        if (day <= 7) w[0] += 1;
        else if (day <= 15) w[1] += 1;
        else if (day <= 22) w[2] += 1;
        else w[3] += 1;
      });
      return [
        { label: 'Minggu 1', value: w[0] },
        { label: 'Minggu 2', value: w[1] },
        { label: 'Minggu 3', value: w[2] },
        { label: 'Minggu 4', value: w[3] },
      ];
    }

    const months = [
      { key: '2026-09', label: 'Sep 2026', baseline: 6 },
      { key: '2026-10', label: 'Okt 2026', baseline: 8 },
      { key: '2026-11', label: 'Nov 2026', baseline: 10 },
      { key: '2026-12', label: 'Des 2026', baseline: 0 },
    ];
    return months.map((m) => {
      const actual = contents.filter((c) => c.date.startsWith(m.key)).length;
      return {
        label: m.label,
        value: m.key === '2026-12' ? actual : actual || m.baseline,
      };
    });
  }, [contents, chartMode]);

  const maxChartVal = Math.max(4, ...chartSeries.map((s) => s.value));

  const platformMetrics = useMemo(() => {
    const safeTotal = Math.max(1, total);
    return ALL_PLATFORMS.map((platform) => {
      const list = contents.filter((c) => c.platform === platform);
      const done = list.filter((c) => c.status === 'Selesai').length;
      const sched = list.filter((c) => c.status === 'Terjadwal').length;
      const pct = Math.round((list.length / safeTotal) * 100);
      return { platform, count: list.length, done, sched, pct };
    }).sort((a, b) => b.count - a.count);
  }, [contents, total]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] lg:text-[26px] font-bold tracking-[-0.02em] text-[#1F1A24]">
          Statistik Performa Konten
        </h1>
        <p className="text-[13px] lg:text-[14px] text-[#7B6974] mt-0.5">
          Pantau produktivitas pembuatan konten, distribusi platform, dan progres publikasi.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 lg:gap-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-5 shadow-[0_6px_22px_rgba(225,91,139,0.05)] flex items-center gap-3.5"
            >
              <div className="w-12 h-12 rounded-full bg-[#FFF0F5] text-[#F43F78] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[24px] font-bold text-[#1F1A24] tabular-nums leading-tight">
                  {kpi.value}
                </div>
                <div className="text-[12px] lg:text-[13px] text-[#7B6974] leading-snug">
                  {kpi.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Growth Bar/Line Chart */}
        <div className="lg:col-span-7 bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-6 shadow-[0_6px_22px_rgba(225,91,139,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-[16px] lg:text-[18px] font-bold text-[#1F1A24] flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#F43F78]" />
              <span>Perkembangan Jumlah Konten</span>
            </h2>

            <div className="inline-flex p-1 rounded-[12px] bg-[#FFF0F5] border border-[#F8DCE6]">
              <button
                type="button"
                onClick={() => setChartMode('mingguan')}
                className={`px-3 py-1.5 rounded-[9px] text-[12px] font-semibold transition-colors ${
                  chartMode === 'mingguan'
                    ? 'bg-white text-[#F43F78] shadow-sm'
                    : 'text-[#624E5B]'
                }`}
              >
                Per Minggu
              </button>
              <button
                type="button"
                onClick={() => setChartMode('bulanan')}
                className={`px-3 py-1.5 rounded-[9px] text-[12px] font-semibold transition-colors ${
                  chartMode === 'bulanan'
                    ? 'bg-white text-[#F43F78] shadow-sm'
                    : 'text-[#624E5B]'
                }`}
              >
                Per Bulan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3 sm:gap-5 items-end h-[210px] pt-6 pb-2 px-2">
            {chartSeries.map((bar) => {
              const heightPct = Math.max(8, Math.round((bar.value / maxChartVal) * 100));
              return (
                <div
                  key={bar.label}
                  className="flex flex-col items-center justify-end h-full gap-2"
                >
                  <span className="text-[13px] font-bold text-[#1F1A24] tabular-nums">
                    {bar.value}
                  </span>
                  <div className="w-full max-w-[54px] flex-1 bg-[#FFF5F8] rounded-[12px] flex items-end overflow-hidden border border-[#F8E7EE]">
                    <div
                      className="w-full bg-gradient-to-t from-[#F43F78] to-[#F895B5] rounded-t-[10px] transition-all duration-300"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] sm:text-[12px] font-medium text-[#7B6974] text-center whitespace-nowrap">
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Platform Distribution & Performance */}
        <div className="lg:col-span-5 bg-white border border-[#F8DCE6] rounded-[18px] p-4 lg:p-6 shadow-[0_6px_22px_rgba(225,91,139,0.05)]">
          <h2 className="text-[16px] lg:text-[18px] font-bold text-[#1F1A24] mb-4">
            Distribusi & Performa Platform
          </h2>

          <div className="space-y-4">
            {platformMetrics.map((m) => (
              <div
                key={m.platform}
                className="p-3.5 rounded-[14px] bg-[#FFFAFB] border border-[#F8E7EE] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-[10px] bg-[#FFF0F5] text-[#F43F78] flex items-center justify-center">
                      <PlatformIcon platform={m.platform} className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[14px] font-bold text-[#1F1A24]">
                        {m.platform}
                      </div>
                      <div className="text-[11.5px] text-[#7B6974] tabular-nums">
                        {m.done} selesai · {m.sched} terjadwal
                      </div>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-[15px] font-bold text-[#F43F78]">
                      {m.pct}%
                    </div>
                    <div className="text-[11px] text-[#7B6974]">
                      {m.count} konten
                    </div>
                  </div>
                </div>

                <div className="h-2 bg-[#F8E7EE] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#F8B8CE] to-[#F43F78] rounded-full transition-all duration-300"
                    style={{ width: `${m.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
