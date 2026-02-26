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
import { formatHour } from '../../utils/date';

export const WindSpeedChart = React.memo(function WindSpeedChart({ data }) {
  const chartData = (data || []).map((item) => ({
    time: formatHour(item.dt),
    speed: item.wind?.speed ?? 0,
  }));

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
          <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" tickFormatter={(v) => `${v} m/s`} />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              backgroundColor: 'rgba(255,255,255,0.95)',
            }}
            formatter={(value) => [`${value} m/s`, 'Wind speed']}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="speed"
            name="Wind speed"
            stroke="#10b981"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});
