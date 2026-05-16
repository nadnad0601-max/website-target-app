import { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, LineChart, Line,
} from 'recharts';
import {
  getKegiatan,
  type Kegiatan,
} from '../utils/kegiatanStore';

/* ── Constants ── */
const KATEGORI_COLORS: Record<string, string> = {
  Tugas:      '#FF6B8A',
  Ujian:      '#FFBF00',
  Organisasi: '#4ECDC4',
  Pribadi:    '#6C8EFF',
};

const PRIORITAS_COLORS: Record<string, string> = {
  Tinggi: '#FF6B6B',
  Sedang: '#FFBF00',
  Rendah: '#2ECC9A',
};

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

/* ── Helpers ── */
function median(arr: number[]): number {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid    = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function computeTren(kegiatan: Kegiatan[]) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
    return {
      hari:      DAY_NAMES[d.getDay()],
      aktivitas: kegiatan.filter((k) => k.createdAt.startsWith(dateStr)).length,
    };
  });
}

/* ── Custom bar shape (rounded top) ── */
function RoundedBar(props: any) {
  const { x, y, width, height, fill } = props;
  const r = 6;
  if (!height || height < 1) return null;
  const h = Math.max(height, r * 2);
  return (
    <path
      d={`
        M${x},${y + h}
        L${x},${y + r}
        Q${x},${y} ${x + r},${y}
        L${x + width - r},${y}
        Q${x + width},${y} ${x + width},${y + r}
        L${x + width},${y + h}
        Z
      `}
      fill={fill}
    />
  );
}

/* ── Tooltips ── */
function BarTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl px-3 py-2 shadow-md text-sm">
      <p className="font-semibold text-gray-700">{label}</p>
      <p style={{ color: payload[0].fill }} className="font-bold">{payload[0].value} kegiatan</p>
    </div>
  );
}
function LineTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl px-3 py-2 shadow-md text-sm">
      <p className="font-semibold text-gray-700">{label}</p>
      <p className="text-[#FFBF00] font-bold">{payload[0].value} aktivitas</p>
    </div>
  );
}

/* ── Custom SVG Donut (no recharts clipping) ── */
interface DonutItem { name: string; value: number; color: string }

function CustomDonut({ data }: { data: DonutItem[] }) {
  const cx = 140, cy = 140;
  const innerR = 58, outerR = 88, labelR = 118;
  const toRad  = (deg: number) => (deg * Math.PI) / 180;
  const total  = data.reduce((s, d) => s + d.value, 0);

  if (total === 0) {
    return (
      <svg width={280} height={280} style={{ overflow: 'visible' }}>
        <circle cx={cx} cy={cy} r={outerR} fill="#F3F4F6" />
        <circle cx={cx} cy={cy} r={innerR} fill="white" />
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central"
          fontSize={12} fill="#9CA3AF">Belum ada data</text>
      </svg>
    );
  }

  let angle = -90;
  return (
    <svg width={280} height={280} style={{ overflow: 'visible' }}>
      {data.map((item) => {
        const pct   = item.value / total;
        const sweep = pct * 360;
        if (sweep < 0.5) { angle += sweep; return null; }

        const startAngle = angle;
        const endAngle   = angle + sweep;
        const midAngle   = startAngle + sweep / 2;
        angle = endAngle;

        const x1 = cx + outerR * Math.cos(toRad(startAngle));
        const y1 = cy + outerR * Math.sin(toRad(startAngle));
        const x2 = cx + outerR * Math.cos(toRad(endAngle));
        const y2 = cy + outerR * Math.sin(toRad(endAngle));
        const x3 = cx + innerR * Math.cos(toRad(endAngle));
        const y3 = cy + innerR * Math.sin(toRad(endAngle));
        const x4 = cx + innerR * Math.cos(toRad(startAngle));
        const y4 = cy + innerR * Math.sin(toRad(startAngle));
        const large = sweep > 180 ? 1 : 0;

        const d = [
          `M ${x1} ${y1}`,
          `A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2}`,
          `L ${x3} ${y3}`,
          `A ${innerR} ${innerR} 0 ${large} 0 ${x4} ${y4}`,
          'Z',
        ].join(' ');

        const lx = cx + labelR * Math.cos(toRad(midAngle));
        const ly = cy + labelR * Math.sin(toRad(midAngle));

        return (
          <g key={item.name}>
            <path d={d} fill={item.color} stroke="#fff" strokeWidth={2.5} />
            <text
              x={lx} y={ly}
              fill={item.color}
              textAnchor="middle"
              dominantBaseline="central"
              fontWeight={800}
              fontSize={12}
            >
              {`${Math.round(pct * 100)}%`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ═══════════════════════════════════════
   Main component
═══════════════════════════════════════ */
export function DashboardAnalitik() {
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);

  useEffect(() => {
    const load = () => setKegiatan(getKegiatan());
    load();
    window.addEventListener('kegiatan-updated', load);
    return () => window.removeEventListener('kegiatan-updated', load);
  }, []);

  /* ── Stat cards ── */
  const total = kegiatan.length;

  const avgKesulitan = useMemo(() => {
    if (total === 0) return '—';
    const avg = kegiatan.reduce((s, k) => s + k.tingkatKesulitan, 0) / total;
    return avg.toFixed(1);
  }, [kegiatan, total]);

  const medianKesulitan = useMemo(() => {
    if (total === 0) return '—';
    const m = median(kegiatan.map((k) => k.tingkatKesulitan));
    return Number.isInteger(m) ? String(m) : m.toFixed(1);
  }, [kegiatan, total]);

  const pctTepat = useMemo(() => {
    if (total === 0) return '—';
    return `${Math.round((kegiatan.filter((k) => k.status === 'Sudah Selesai').length / total) * 100)}`;
  }, [kegiatan, total]);

  const statCards = [
    { label: 'Semua Kegiatan',        value: String(total),     unit: '',  accent: '#6C8EFF', bg: '#EEF2FF' },
    { label: 'Rata-rata Kesulitan',   value: avgKesulitan,      unit: '',  accent: '#FFBF00', bg: '#FFF8E1' },
    { label: 'Median Kesulitan',      value: medianKesulitan,   unit: '',  accent: '#FF6B6B', bg: '#FFF0F0' },
    { label: 'Persentase Tepat Waktu', value: pctTepat,         unit: '%', accent: '#2ECC9A', bg: '#E8FAF3' },
  ];

  /* ── Bar chart: distribusi prioritas ── */
  const distribusiData = useMemo(() => [
    { label: 'Tinggi', value: kegiatan.filter((k) => k.prioritas === 'Tinggi').length, color: '#FF6B6B' },
    { label: 'Sedang', value: kegiatan.filter((k) => k.prioritas === 'Sedang').length, color: '#FFBF00' },
    { label: 'Rendah', value: kegiatan.filter((k) => k.prioritas === 'Rendah').length, color: '#2ECC9A' },
  ], [kegiatan]);

  /* ── Donut chart: proporsi kategori ── */
  const proporsiData = useMemo<DonutItem[]>(() => {
    return (['Tugas', 'Ujian', 'Organisasi', 'Pribadi'] as const).map((k) => ({
      name:  k,
      value: kegiatan.filter((item) => item.kategori === k).length,
      color: KATEGORI_COLORS[k],
    }));
  }, [kegiatan]);

  /* ── Line chart: tren aktivitas per hari (7 hari terakhir) ── */
  const trenData = useMemo(() => computeTren(kegiatan), [kegiatan]);

  /* ─────── RENDER ─────── */
  return (
    <div className="min-h-full flex flex-col gap-5">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Analitik</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Pantau performa dan aktivitas kegiatanmu secara menyeluruh.
        </p>
      </div>

      {/* ── Row 1: Stat Cards (smaller) ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3"
          >
            <div
              className="w-6 h-1 rounded-full mb-2"
              style={{ backgroundColor: card.accent }}
            />
            <p className="text-xs text-gray-400 mb-1 leading-tight">{card.label}</p>
            <p className="text-2xl font-bold text-gray-800">
              {card.value}
              {card.unit && card.value !== '—' && (
                <span className="text-base ml-0.5">{card.unit}</span>
              )}
            </p>
          </div>
        ))}
      </div>

      {/* ── Row 2: Bar Chart + Donut Chart ── */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">

        {/* Bar Chart – Distribusi Prioritas */}
        <div className="md:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <p className="font-semibold text-gray-800 text-sm mb-1">Distribusi Prioritas</p>
          <p className="text-xs text-gray-400 mb-5">Jumlah kegiatan berdasarkan tingkat prioritas</p>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={distribusiData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                barSize={52}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#9CA3AF', fontFamily: 'Poppins' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#D1D5DB', fontFamily: 'Poppins' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
                <Bar dataKey="value" shape={<RoundedBar />} isAnimationActive>
                  {distribusiData.map((entry) => (
                    <Cell key={`bar-${entry.label}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart – Proporsi Jenis Kegiatan */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <p className="font-semibold text-gray-800 text-sm mb-1">Proporsi Jenis Kegiatan</p>
          <p className="text-xs text-gray-400 mb-3">Komposisi berdasarkan kategori</p>

          {/* Custom SVG donut — labels outside, colored, never clipped */}
          <div className="flex items-center justify-center py-2">
            <CustomDonut data={proporsiData} />
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2">
            {proporsiData.map((item) => {
              const total2 = proporsiData.reduce((s, d) => s + d.value, 0);
              const pct    = total2 > 0 ? Math.round((item.value / total2) * 100) : 0;
              return (
                <div key={item.name} className="flex items-center gap-1.5">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-gray-500">{item.name}</span>
                  <span className="text-xs font-semibold text-gray-700 ml-auto">
                    {item.value > 0 ? `${pct}%` : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Row 3: Line Chart – Tren Aktivitas ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <p className="font-semibold text-gray-800 text-sm mb-1">Tren Aktivitas</p>
        <p className="text-xs text-gray-400 mb-5">
          Jumlah kegiatan ditambahkan per hari — 7 hari terakhir
        </p>
        <div style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart
              data={trenData}
              margin={{ top: 10, right: 20, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
              <XAxis
                dataKey="hari"
                tick={{ fontSize: 12, fill: '#9CA3AF', fontFamily: 'Poppins' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#D1D5DB', fontFamily: 'Poppins' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<LineTooltip />} />
              <Line
                type="monotone"
                dataKey="aktivitas"
                stroke="#FFBF00"
                strokeWidth={2.5}
                dot={{ fill: '#FFBF00', r: 5, strokeWidth: 0 }}
                activeDot={{ r: 7, fill: '#FFBF00', stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
