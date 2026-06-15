import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../api';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    location: '',
    date: '',
    ticketPrice: '',
    totalSeats: '',
    category: '',
    theme: 'normal',
    minAge: '',
    maxAge: '',
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data } = await api.get('/events');
      setEvents(data);
    } catch (error) {
      toast.error('Failed to fetch events');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({ ...prev, image: data.url }));
      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, formData);
        toast.success('Event updated');
      } else {
        await api.post('/events', formData);
        toast.success('Event created');
      }
      setShowModal(false);
      resetForm();
      fetchEvents();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await api.delete(`/events/${id}`);
        toast.success('Event deleted');
        fetchEvents();
      } catch (error) {
        toast.error('Failed to delete event');
      }
    }
  };

  const openEdit = (event) => {
    setFormData({
      title: event.title,
      description: event.description,
      image: event.image,
      location: event.location,
      date: new Date(event.date).toISOString().substring(0, 10),
      ticketPrice: event.ticketPrice,
      totalSeats: event.totalSeats,
      category: event.category,
      theme: event.theme || 'normal',
      minAge: event.minAge !== undefined ? event.minAge : '',
      maxAge: event.maxAge !== undefined ? event.maxAge : '',
    });
    setEditingId(event._id);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '', description: '', image: '', location: '',
      date: '', ticketPrice: '', totalSeats: '', category: '', theme: 'normal',
      minAge: '', maxAge: ''
    });
    setEditingId(null);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Events Management</h2>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-teal-600 text-white px-4 py-2 rounded flex items-center hover:bg-teal-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Event
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 font-semibold text-slate-600">Event</th>
              <th className="p-4 font-semibold text-slate-600">Date</th>
              <th className="p-4 font-semibold text-slate-600">Location</th>
              <th className="p-4 font-semibold text-slate-600">Price</th>
              <th className="p-4 font-semibold text-slate-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map(event => (
              <tr key={event._id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-4 flex items-center">
                  <img src={event.image || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80'} alt={event.title || 'Event'} className="w-12 h-12 rounded object-cover mr-4" />
                  <div>
                    <p className="font-semibold text-slate-800">{event.title || 'Untitled Event'}</p>
                    <div className="flex gap-2 items-center mt-1">
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{event.category || 'Uncategorized'}</span>
                      <span className={`text-[11px] px-1.5 py-0.5 rounded font-medium ${event.theme === 'spiritual' ? 'bg-purple-100 text-purple-700' : 'bg-rose-100 text-rose-700'}`}>
                        {event.theme === 'spiritual' ? 'Spiritual' : 'Normal (Love)'}
                      </span>
                      {event.minAge !== undefined && event.maxAge !== undefined && (
                        <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded font-semibold">
                          Age: {event.minAge} - {event.maxAge}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="p-4 text-slate-600">{event.date ? new Date(event.date).toLocaleDateString() : 'N/A'}</td>
                <td className="p-4 text-slate-600">{event.location || 'N/A'}</td>
                <td className="p-4 text-slate-600">₹{event.ticketPrice !== undefined ? event.ticketPrice : 0}</td>
                <td className="p-4 text-right">
                  <button onClick={() => openEdit(event)} className="text-blue-500 hover:text-blue-700 mr-3">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(event._id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-500">No events found. Create one!</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">{editingId ? 'Edit Event' : 'Create Event'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                  <input type="text" required className="w-full border rounded p-2" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select
                    required
                    className="w-full border rounded p-2 bg-white"
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="">Select Category</option>
                    <option value="Traditional Event">Traditional Event</option>
                    <option value="Social Event">Social Event</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Theme</label>
                  <select required className="w-full border rounded p-2" value={formData.theme} onChange={e => setFormData({ ...formData, theme: e.target.value })}>
                    <option value="normal">Normal (Love)</option>
                    <option value="spiritual">Spiritual</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Min Age Limit</label>
                  <input type="number" required placeholder="e.g. 18" className="w-full border rounded p-2" value={formData.minAge} onChange={e => setFormData({ ...formData, minAge: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Max Age Limit</label>
                  <input type="number" required placeholder="e.g. 45" className="w-full border rounded p-2" value={formData.maxAge} onChange={e => setFormData({ ...formData, maxAge: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea required className="w-full border rounded p-2" rows="3" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                  <input type="text" required className="w-full border rounded p-2" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input type="date" required className="w-full border rounded p-2" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Ticket Price (₹)</label>
                  <input type="number" required className="w-full border rounded p-2" value={formData.ticketPrice} onChange={e => setFormData({ ...formData, ticketPrice: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Total Seats</label>
                  <input type="number" required className="w-full border rounded p-2" value={formData.totalSeats} onChange={e => setFormData({ ...formData, totalSeats: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Image URL or Upload</label>
                <div className="flex gap-2">
                  <input type="text" className="w-full border rounded p-2" placeholder="Image URL" value={formData.image} onChange={e => setFormData({ ...formData, image: e.target.value })} />
                  <input type="file" id="imageUpload" className="hidden" onChange={handleImageUpload} />
                  <label htmlFor="imageUpload" className="bg-slate-200 text-slate-700 px-4 py-2 rounded cursor-pointer hover:bg-slate-300 whitespace-nowrap">
                    {uploading ? '...' : 'Upload'}
                  </label>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                <button type="submit" disabled={loading} className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700">
                  {loading ? 'Saving...' : 'Save Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
