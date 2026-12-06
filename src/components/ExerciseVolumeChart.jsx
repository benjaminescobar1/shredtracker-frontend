
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

function ExerciseVolumeChart({ history = [] }) {
  const chartData = history.map((session, index) => ({
    session: index + 1,
    date: session.workout_date.slice(0, 10),
    volume: Number(session.volume_lb)
  }));

  if (chartData.length === 0) {
    return <p>No volume history available.</p>;
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 15,
            right: 20,
            bottom: 10,
            left: 0
          }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#404040"
          />

          <XAxis
            dataKey="session"
            stroke="#b3b3b3"
            tickFormatter={(value) => `#${value}`}
          />

          <YAxis
            stroke="#b3b3b3"
            domain={[0, 'auto']}
            unit=" lbs"
            width={85}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: '#1a1a1a',
              border: '1px solid #555',
              borderRadius: '8px'
            }}
            labelStyle={{ color: '#ffffff' }}
            labelFormatter={(label, payload) =>
              payload?.[0]?.payload?.date || `Session ${label}`
            }
            formatter={(value) => [
              `${Number(value).toLocaleString()} lbs`,
              'Volume'
            ]}
          />

          <Line
            type="linear"
            dataKey="volume"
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

export default ExerciseVolumeChart;
