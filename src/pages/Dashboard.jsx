import { useState, useEffect } from 'react';
import { Users, Calendar, Ticket, IndianRupee } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalBookings: 0,
    totalRevenue: 0,
    activeEvents: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const eventsRes = await api.get('/events');
        const bookingsRes = await api.get('/bookings');
        
        const events = eventsRes.data;
        const bookings = bookingsRes.data;

        const totalRevenue = bookings.reduce((acc, curr) => acc + curr.totalAmount, 0);

        setStats({
          totalEvents: events.length,
          activeEvents: events.filter(e => e.isPublished).length,
          totalBookings: bookings.length,
          totalRevenue: totalRevenue
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { title: 'Total Events', value: stats.totalEvents, icon: <Calendar className="text-blue-500" size={32} />, bg: 'bg-blue-50' },
    { title: 'Active Events', value: stats.activeEvents, icon: <Users className="text-green-500" size={32} />, bg: 'bg-green-50' },
    { title: 'Total Bookings', value: stats.totalBookings, icon: <Ticket className="text-purple-500" size={32} />, bg: 'bg-purple-50' },
    { title: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: <IndianRupee className="text-orange-500" size={32} />, bg: 'bg-orange-50' },
  ];

  return (
    <div>
      <h2 className="text-3xl font-bold text-slate-800 mb-8">Dashboard Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">{card.title}</p>
              <h3 className="text-2xl font-bold text-slate-800">{card.value}</h3>
            </div>
            <div className={`p-4 rounded-full ${card.bg}`}>
              {card.icon}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
