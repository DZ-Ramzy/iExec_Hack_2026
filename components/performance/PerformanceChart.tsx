"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type DataPoint = {
  timestamp: number;
  apy: number;
};

type Props = {
  data: DataPoint[];
};

function formatTimestamp(ts: number): string {
  return new Date(ts * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PerformanceChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-border-subtle bg-bg-card">
        <p className="text-sm text-gray-500">No execution data yet. Execute a strategy to see performance.</p>
      </div>
    );
  }

  const chartData = data.map((d) => ({
    time: formatTimestamp(d.timestamp),
    apy: (d.apy / 100).toFixed(2),
  }));

  return (
    <div className="rounded-xl border border-border-subtle bg-bg-card p-5">
      <h3 className="mb-4 text-sm font-medium text-gray-400 uppercase tracking-wider">APY History</h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
          <XAxis
            dataKey="time"
            tick={{ fill: "#6B7280", fontSize: 11 }}
            axisLine={{ stroke: "#1F2937" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#6B7280", fontSize: 11 }}
            axisLine={{ stroke: "#1F2937" }}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={{ backgroundColor: "#111827", border: "1px solid #1F2937", borderRadius: "8px" }}
            labelStyle={{ color: "#9CA3AF", fontSize: 12 }}
            itemStyle={{ color: "#00D4AA" }}
            formatter={(value: string | number) => [`${value}%`, "APY"]}
          />
          <Line
            type="monotone"
            dataKey="apy"
            stroke="#00D4AA"
            strokeWidth={2}
            dot={{ fill: "#00D4AA", r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
