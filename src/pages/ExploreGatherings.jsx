import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../api';

const ExploreGatherings = () => {
  const [gatherings, setGatherings] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    image: '',
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchGatherings();
  }, []);

  const fetchGatherings = async () => {
    try {
      const { data } = await api.get('/explore-gatherings');
      setGatherings(data);
    } catch (error) {
      toast.error('Failed to fetch explore gatherings');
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
        await api.put(`/explore-gatherings/${editingId}`, formData);
        toast.success('Explore gathering updated');
      } else {
        await api.post('/explore-gatherings', formData);
        toast.success('Explore gathering created');
      }
      setShowModal(false);
      resetForm();
      fetchGatherings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save gathering');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this gathering category?')) {
      try {
        await api.delete(`/explore-gatherings/${id}`);
        toast.success('Gathering category deleted');
        fetchGatherings();
      } catch (error) {
        toast.error('Failed to delete gathering category');
      }
    }
  };

  const openEdit = (gathering) => {
    setFormData({
      name: gathering.name,
      image: gathering.image,
    });
    setEditingId(gathering._id);
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      image: '',
    });
    setEditingId(null);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Explore Gatherings</h2>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="bg-teal-600 text-white px-4 py-2 rounded flex items-center hover:bg-teal-700 transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Category
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="p-4 font-semibold text-slate-600">Category Name</th>
              <th className="p-4 font-semibold text-slate-600">Image</th>
              <th className="p-4 font-semibold text-slate-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {gatherings.map(gathering => (
              <tr key={gathering._id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-4 font-semibold text-slate-800">{gathering.name}</td>
                <td className="p-4">
                  <img src={gathering.image} alt={gathering.name} className="w-16 h-16 rounded object-cover" />
                </td>
                <td className="p-4 text-right">
                  <button onClick={() => openEdit(gathering)} className="text-blue-500 hover:text-blue-700 mr-3">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(gathering._id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {gatherings.length === 0 && (
              <tr>
                <td colSpan="3" className="p-8 text-center text-slate-500">No categories found. Create one!</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">{editingId ? 'Edit Category' : 'Create Category'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  className="w-full border rounded p-2"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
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
                  <input type="file" id="gatheringImageUpload" className="hidden" onChange={handleImageUpload} />
                  <label htmlFor="gatheringImageUpload" className="bg-slate-200 text-slate-700 px-4 py-2 rounded cursor-pointer hover:bg-slate-300 whitespace-nowrap">
                    {uploading ? '...' : 'Upload'}
                  </label>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 font-sans">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                <button type="submit" disabled={loading || uploading} className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700">
                  {loading ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExploreGatherings;
