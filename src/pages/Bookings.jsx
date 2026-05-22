import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../api';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/bookings');
      setBookings(data);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Booking Management</h2>
        <p className="text-slate-500 mt-2">View all attendees and their ticket details.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading bookings...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-4 font-semibold text-slate-600">Booking ID</th>
                  <th className="p-4 font-semibold text-slate-600">Attendee Info</th>
                  <th className="p-4 font-semibold text-slate-600">Event</th>
                  <th className="p-4 font-semibold text-slate-600">Tickets</th>
                  <th className="p-4 font-semibold text-slate-600">Amount Paid</th>
                  <th className="p-4 font-semibold text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => (
                  <tr key={booking._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-4 text-sm text-slate-500 font-mono">{booking.bookingId}</td>
                    <td className="p-4">
                      <p className="font-semibold text-slate-800">{booking.userId?.name || 'Unknown User'}</p>
                      <p className="text-xs text-slate-500">{booking.userId?.email || 'N/A'}</p>
                    </td>
                    <td className="p-4 font-medium text-slate-700">{booking.eventId?.title || 'Deleted Event'}</td>
                    <td className="p-4 text-slate-600">{booking.ticketCount}</td>
                    <td className="p-4 text-slate-600">₹{booking.totalAmount}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                        {booking.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500">No bookings found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;
