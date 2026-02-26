import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatForecastDate } from '../../utils/date';

function aggregateDailyPop(list) {
  const byDay = {};
  (list || []).forEach((item) => {
    const d = new Date(item.dt * 1000).toDateString();
    if (!byDay[d]) byDay[d] = { dt: item.dt, pop: [] };
    byDay[d].pop.push(item.pop ?? 0);
  });
  return Object.values(byDay).map((day) => ({
    date: formatForecastDate(day.dt),
    precipitation: day.pop.length ? Math.max(...day.pop) * 100 : 0,
  }));
}

export const PrecipitationChart = React.memo(function PrecipitationChart({ forecastList }) {
  const chartData = aggregateDailyPop(forecastList || []);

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
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-600" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#6b7280" />
          <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" tickFormatter={(v) => `${v}%`} />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              backgroundColor: 'rgba(255,255,255,0.95)',
            }}
            formatter={(value) => [`${Math.round(value)}%`, 'Precipitation']}
          />
          <Legend />
          <Bar dataKey="precipitation" name="Precipitation %" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
});
