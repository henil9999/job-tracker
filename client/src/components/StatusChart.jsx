import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const STATUS_COLORS = {
  Applied: '#3B82F6',
  Screening: '#F59E0B',
  Interview: '#8B5CF6',
  Offer: '#10B981',
  Rejected: '#EF4444',
};

const StatusChart = ({ stats }) => {
  if (stats.length === 0) {
    return (
      <p className="text-center text-gray-400 py-6 text-sm">
        No data yet — add your first job application!
      </p>
    );
  }

  const data = {
    labels: stats.map(s => s._id),
    datasets: [{
      data: stats.map(s => s.count),
      backgroundColor: stats.map(s => STATUS_COLORS[s._id] || '#888'),
      borderWidth: 0,
    }]
  };

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-sm font-medium text-gray-600 mb-4">
        Applications by Status
      </h3>
      <div style={{ height: '220px', width: '220px' }}>
        <Doughnut
          data={data}
          options={{
            maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom' }
            }
          }}
        />
      </div>
    </div>
  );
};

export default StatusChart;