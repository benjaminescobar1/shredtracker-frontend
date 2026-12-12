import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';

function WeightHistoryChart({ entries = [] }) {
  const chartData = [...entries]
    .sort((first, second) =>
      first.entry_date.localeCompare(second.entry_date)
    )
    .map(entry => ({
      date: entry.entry_date.slice(0, 10),
      weight: Number(entry.weight_lb)
    }));

  function formatDate(date) {
    return new Date(`${date}T00:00:00`)
      .toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
  }

  if (chartData.length === 0) {
    return (
      <p>
        Log your weight to start tracking your progress.
      </p>
    );
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 15,
            right: 20,
            left: 0,
            bottom: 10
          }}
        >
          <CartesianGrid
            stroke="#404040"
            strokeDasharray="3 3"
          />

          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            stroke="#b3b3b3"
            tick={{ fontSize: 12 }}
          />

          <YAxis
            domain={['auto', 'auto']}
            stroke="#b3b3b3"
            tick={{ fontSize: 12 }}
            unit=" lbs"
            width={75}
          />

          <Tooltip
            labelFormatter={formatDate}
            formatter={value => [
              `${value} lbs`,
              'Weight'
            ]}
            contentStyle={{
              backgroundColor: '#1a1a1a',
              border: '1px solid #555555',
              borderRadius: '8px',
              color: '#f5f5f5'
            }}
            labelStyle={{
              color: '#f5f5f5'
            }}
            itemStyle={{
              color: '#60a5fa'
            }}
          />

          <Line
            type="monotone"
            dataKey="weight"
            stroke="#60a5fa"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default WeightHistoryChart;