import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatTemp } from '../../utils/temp';
import { formatHour } from '../../utils/date';

export const TemperatureTrendChart = React.memo(function TemperatureTrendChart({ data, unit = 'celsius' }) {
  const chartData = (data || []).map((item) => ({
    time: formatHour(item.dt),
    temp: item.main?.temp,
    feelsLike: item.main?.feels_like,
  })).filter((d) => d.temp != null || d.feelsLike != null);

  if (chartData.length === 0) {
    return (
      <div className="h-full min-h-[160px] sm:min-h-[200px] w-full flex items-center justify-center rounded-xl bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 text-sm">
        No data yet
      </div>
    );
  }

  return (
    <div className="h-full w-full min-h-[160px] sm:min-h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-600" />
          <XAxis dataKey="time" tick={{ fontSize: 12 }} stroke="#6b7280" />
          <YAxis
            tickFormatter={(v) => `${Math.round(v)}°`}
            tick={{ fontSize: 12 }}
            stroke="#6b7280"
          />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              backgroundColor: 'rgba(255,255,255,0.95)',
            }}
            formatter={(value) => [formatTemp(value, unit), '']}
            labelFormatter={(label) => `Time: ${label}`}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="temp"
            name="Temperature"
            stroke="#6366f1"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="feelsLike"
            name="Feels like"
            stroke="#8b5cf6"
            strokeWidth={2}
            dot={false}
            strokeDasharray="4 4"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});
