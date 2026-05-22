import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../api';

const CuratedFormats = () => {
  const [formats, setFormats] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    tag: '',
    description: '',
    image: '',
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchFormats();
  }, []);

  const fetchFormats = async () => {
    try {
      const { data } = await api.get('/curated-formats');
      setFormats(data);
    } catch (error) {
      toast.error('Failed to fetch curated formats');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    const uploadFormData = new FormData();
    uploadFormData.append('image', file);

    setUploading(true);
    try {
      const { data } = await api.post('/upload', uploadFormData, {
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
        await api.put(`/curated-formats/${editingId}`, formData);
        toast.success('Curated format updated');
      } else {
        await api.post('/curated-formats', formData);
        toast.success('Curated format created');
      }
      setShowModal(false);
      resetForm();
      fetchFormats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save format');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this curated format?')) {
      try {
        await api.delete(`/curated-formats/${id}`);
        toast.success('Curated format deleted');
        fetchFormats();
      } catch (error) {
        toast.error('Failed to delete curated format');
      }
    }
  };

  const openEdit = (format) => {
    setFormData({
      title: format.title,
      tag: format.tag,
      description: format.description,
      image: format.image,
    });
    setEditingId(format._id);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      tag: '',
      description: '',
      image: '',
    });
    setEditingId(null);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Curated Event Formats</h2>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-teal-600 text-white px-4 py-2 rounded flex items-center hover:bg-teal-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Format
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 font-semibold text-slate-600">Format Title</th>
              <th className="p-4 font-semibold text-slate-600">Tag</th>
              <th className="p-4 font-semibold text-slate-600">Description</th>
              <th className="p-4 font-semibold text-slate-600">Image</th>
              <th className="p-4 font-semibold text-slate-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {formats.map(format => (
              <tr key={format._id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-4 font-semibold text-slate-800">{format.title}</td>
                <td className="p-4">
                  <span className="text-[11px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded font-bold">{format.tag}</span>
                </td>
                <td className="p-4 text-slate-500 text-xs max-w-xs truncate">{format.description}</td>
                <td className="p-4">
                  <img src={format.image} alt={format.title} className="w-16 h-16 rounded object-cover" />
                </td>
                <td className="p-4 text-right whitespace-nowrap">
                  <button onClick={() => openEdit(format)} className="text-blue-500 hover:text-blue-700 mr-3">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(format._id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {formats.length === 0 && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-500">No curated formats found. Create one!</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">{editingId ? 'Edit Format' : 'Create Format'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Format Title</label>
                  <input
                    type="text"
                    required
                    className="w-full border rounded p-2"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tag (e.g. RELAXED VIBES)</label>
                  <input
                    type="text"
                    required
                    className="w-full border rounded p-2"
                    value={formData.tag}
                    onChange={e => setFormData({ ...formData, tag: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  required
                  className="w-full border rounded p-2"
                  rows="3"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Image URL or Upload</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    className="w-full border rounded p-2"
                    placeholder="Image URL"
                    value={formData.image}
                    onChange={e => setFormData({ ...formData, image: e.target.value })}
                  />
                  <input type="file" id="formatImageUpload" className="hidden" onChange={handleImageUpload} />
                  <label htmlFor="formatImageUpload" className="bg-slate-200 text-slate-700 px-4 py-2 rounded cursor-pointer hover:bg-slate-300 whitespace-nowrap">
                    {uploading ? '...' : 'Upload'}
                  </label>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 font-sans">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                <button type="submit" disabled={loading || uploading} className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700">
                  {loading ? 'Saving...' : 'Save Format'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CuratedFormats;
