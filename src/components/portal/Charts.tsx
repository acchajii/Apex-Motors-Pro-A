"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const GOLD = "#c9a227";
const CHAMPAGNE = "#e8d5a3";

const PALETTE = [
  "#c9a227",
  "#e8d5a3",
  "#10b981",
  "#38bdf8",
  "#a78bfa",
  "#fb7185",
  "#facc15",
  "#34d399",
  "#60a5fa",
];

function tooltipStyle() {
  return {
    backgroundColor: "rgba(12,14,19,0.96)",
    border: "1px solid rgba(42,48,64,0.9)",
    borderRadius: "12px",
    color: "#f4f4f5",
    fontSize: "12px",
    padding: "10px 14px",
    boxShadow: "0 20px 50px -24px rgba(0,0,0,0.9)",
  };
}

export function RevenueChart({
  data,
}: {
  data: { month: string; value: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={GOLD} stopOpacity={0.45} />
            <stop offset="100%" stopColor={GOLD} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(42,48,64,0.75)"
          vertical={false}
        />
        <XAxis
          dataKey="month"
          tick={{ fill: "rgba(244,244,245,0.4)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "rgba(244,244,245,0.4)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(value: number) =>
            value >= 1000 ? `$${Math.round(value / 1000)}k` : `$${value}`
          }
        />
        <Tooltip
          contentStyle={tooltipStyle()}
          formatter={(value) => [`$${Number(value).toLocaleString()}`, "Revenue"]}
          cursor={{ stroke: "rgba(201,162,39,0.4)" }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={GOLD}
          strokeWidth={2.5}
          fill="url(#revenueFill)"
          dot={{ r: 3.5, fill: CHAMPAGNE, strokeWidth: 0 }}
          activeDot={{ r: 6, fill: GOLD }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BrandChart({
  data,
}: {
  data: { brand: string; count: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(42,48,64,0.75)"
          horizontal={false}
        />
        <XAxis
          type="number"
          tick={{ fill: "rgba(244,244,245,0.4)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <YAxis
          type="category"
          dataKey="brand"
          width={98}
          tick={{ fill: "rgba(244,244,245,0.6)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={tooltipStyle()}
          formatter={(value) => [`${Number(value)} vehicle(s)`, "Stock"]}
          cursor={{ fill: "rgba(201,162,39,0.08)" }}
        />
        <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
          {data.map((entry, index) => (
            <Cell
              key={entry.brand}
              fill={PALETTE[index % PALETTE.length]}
              fillOpacity={0.85}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-[168px] w-[168px] shrink-0">
        <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90">
          <circle
            cx="21"
            cy="21"
            r="15.915"
            fill="transparent"
            stroke="rgba(42,48,64,0.8)"
            strokeWidth="5"
          />
          {data.map((entry, index) => {
            const percent = (entry.value / total) * 100;
            const dash = `${percent} ${100 - percent}`;
            const element = (
              <circle
                key={entry.name}
                cx="21"
                cy="21"
                r="15.915"
                fill="transparent"
                stroke={PALETTE[index % PALETTE.length]}
                strokeWidth="5"
                strokeDasharray={dash}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              />
            );
            offset += percent;
            return element;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="font-display text-2xl font-bold text-white">{total}</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/40">
              Total
            </p>
          </div>
        </div>
      </div>

      <ul className="flex-1 space-y-2">
        {data.map((entry, index) => (
          <li
            key={entry.name}
            className="flex items-center justify-between gap-3 text-[12.5px]"
          >
            <span className="flex items-center gap-2 text-white/60">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: PALETTE[index % PALETTE.length] }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-white/80">{entry.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
