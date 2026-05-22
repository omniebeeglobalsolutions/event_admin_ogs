import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, Ticket, LogOut, Compass, Layers, Image } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminInfo');
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Events', path: '/events', icon: <Calendar size={20} /> },
    { name: 'Bookings', path: '/bookings', icon: <Ticket size={20} /> },
    { name: 'Explore Gatherings', path: '/explore-gatherings', icon: <Compass size={20} /> },
    { name: 'Curated Formats', path: '/curated-formats', icon: <Layers size={20} /> },
    { name: 'Gallery', path: '/gallery', icon: <Image size={20} /> },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold tracking-wider text-teal-400">ADMIN PANEL</h1>
      </div>
      
      <nav className="flex-1 mt-6">
        <ul>
          {navItems.map((item) => (
            <li key={item.name} className="mb-2">
              <Link
                to={item.path}
                className={`flex items-center px-6 py-3 transition-colors ${
                  location.pathname === item.path
                    ? 'bg-slate-800 text-teal-400 border-r-4 border-teal-400'
                    : 'hover:bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors rounded"
        >
          <LogOut size={20} className="mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
