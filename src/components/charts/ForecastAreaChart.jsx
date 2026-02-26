import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatTemp } from '../../utils/temp';
import { formatForecastDate } from '../../utils/date';

/**
 * Aggregate list of 3h forecasts into one point per day (max/min or avg)
 */
function aggregateDaily(list) {
  const byDay = {};
  (list || []).forEach((item) => {
    const d = new Date(item.dt * 1000).toDateString();
    if (!byDay[d]) byDay[d] = { dt: item.dt, temps: [], pop: [] };
    byDay[d].temps.push(item.main?.temp);
    byDay[d].pop.push(item.pop ?? 0);
  });
  return Object.values(byDay).map((day) => ({
    date: formatForecastDate(day.dt),
    temp: day.temps.length ? day.temps.reduce((a, b) => a + b, 0) / day.temps.length : null,
    pop: day.pop.length ? Math.max(...day.pop) : 0,
  }));
}

export const ForecastAreaChart = React.memo(function ForecastAreaChart({ forecastList, unit = 'celsius' }) {
  const chartData = aggregateDaily(forecastList || []).filter((d) => d.temp != null);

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
        <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-600" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#6b7280" />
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
            formatter={(value) => [value != null ? formatTemp(value, unit) : '--', 'Avg temp']}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="temp"
            name="Temperature"
            stroke="#6366f1"
            fill="#6366f1"
            fillOpacity={0.3}
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});
