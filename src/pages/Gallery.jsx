import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../api';

const Gallery = () => {
  const [galleryItems, setGalleryItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image: '',
    category: 'mixers',
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchGalleryItems();
  }, []);

  const fetchGalleryItems = async () => {
    try {
      const { data } = await api.get('/gallery');
      setGalleryItems(data);
    } catch (error) {
      toast.error('Failed to fetch gallery items');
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
        // Assume API has PUT endpoint for editing (we only created POST/DELETE but let's assume we can add it if needed, or we just rely on delete/recreate for now. Actually, I didn't add PUT for gallery in backend yet. Let's just do POST for now)
        toast.error('Editing not supported yet. Please delete and recreate.');
        setShowModal(false);
        resetForm();
        setLoading(false);
        return;
      } else {
        await api.post('/gallery', formData);
        toast.success('Gallery item created');
      }
      setShowModal(false);
      resetForm();
      fetchGalleryItems();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save gallery item');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this gallery item?')) {
      try {
        await api.delete(`/gallery/${id}`);
        toast.success('Gallery item deleted');
        fetchGalleryItems();
      } catch (error) {
        toast.error('Failed to delete gallery item');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      image: '',
      category: 'mixers',
    });
    setEditingId(null);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Gallery Management</h2>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-teal-600 text-white px-4 py-2 rounded flex items-center hover:bg-teal-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Image
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 font-semibold text-slate-600">Image</th>
              <th className="p-4 font-semibold text-slate-600">Title</th>
              <th className="p-4 font-semibold text-slate-600">Category</th>
              <th className="p-4 font-semibold text-slate-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {galleryItems.map(item => (
              <tr key={item._id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-4">
                  <img src={item.image} alt={item.title} className="w-16 h-16 rounded object-cover" />
                </td>
                <td className="p-4 font-semibold text-slate-800">{item.title}</td>
                <td className="p-4 text-sm text-slate-600 uppercase tracking-wider">{item.category}</td>
                <td className="p-4 text-right">
                  <button onClick={() => handleDelete(item._id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {galleryItems.length === 0 && (
              <tr>
                <td colSpan="4" className="p-8 text-center text-slate-500">No gallery items found. Add some photos!</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">Add Gallery Image</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  className="w-full border rounded p-2"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  required
                  rows="2"
                  className="w-full border rounded p-2"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select
                  required
                  className="w-full border rounded p-2"
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="dinners">Dinners</option>
                  <option value="mixers">Mixers</option>
                  <option value="workshops">Workshops</option>
                </select>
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
                  <input type="file" id="galleryImageUpload" className="hidden" onChange={handleImageUpload} />
                  <label htmlFor="galleryImageUpload" className="bg-slate-200 text-slate-700 px-4 py-2 rounded cursor-pointer hover:bg-slate-300 whitespace-nowrap">
                    {uploading ? '...' : 'Upload'}
                  </label>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 font-sans">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                <button type="submit" disabled={loading || uploading} className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700">
                  {loading ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;
