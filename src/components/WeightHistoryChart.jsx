
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

function WeightHistoryChart({ entries }) {
  const chartData = entries
    .map((entry) => ({
      date: entry.entry_date.slice(0, 10),
      weight: Number(entry.weight_lb)
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (chartData.length === 0) {
    return <p>No weight readings available to display.</p>;
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 15, right: 20, bottom: 10, left: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#404040"
          />

          <XAxis
            dataKey="date"
            stroke="#b3b3b3"
            tickFormatter={(date) => date.slice(5)}
          />

          <YAxis
            stroke="#b3b3b3"
            domain={['auto', 'auto']}
            unit=" lbs"
            width={80}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: '#1a1a1a',
              border: '1px solid #555',
              borderRadius: '8px'
            }}
            labelStyle={{ color: '#ffffff' }}
            formatter={(value) => [`${value} lbs`, 'Weight']}
          />

          <Line
            type="linear"
            dataKey="weight"
            stroke="#60a5fa"
            strokeWidth={3}
            dot={{ r: 5, fill: '#60a5fa' }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default WeightHistoryChart;
