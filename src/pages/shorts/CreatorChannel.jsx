import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { FiPlay, FiTrash2, FiArrowLeft, FiHeart } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CreatorChannel = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [shorts, setShorts] = useState([]);
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChannelShorts();
  }, [userId]);

  const fetchChannelShorts = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/shorts/channel/${userId}`);
      setShorts(data.data.shorts);
      if (data.data.shorts.length > 0) {
        setCreator(data.data.shorts[0].author);
      }
    } catch (err) {
      toast.error('Failed to load channel');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to permanently delete this Short?')) return;
    
    try {
      await api.delete(`/shorts/${id}`);
      setShorts(shorts.filter(s => s._id !== id));
      toast.success('Short deleted successfully');
    } catch (err) {
      toast.error('Failed to delete short');
    }
  };

  const totalLikes = shorts.reduce((acc, curr) => acc + (curr.likes?.length || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 border-t border-transparent">
      <Navbar />
      <div className="max-w-4xl mx-auto pt-24 px-4 pb-12 animate-fade-in">
        
        {/* Back Button */}
        <button onClick={() => navigate('/shorts')} className="flex items-center gap-2 text-gray-500 hover:text-green-600 transition-colors mb-6 font-bold">
          <FiArrowLeft /> Back to Feed
        </button>

        {/* Channel Header */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl border border-gray-100 dark:border-slate-700 mb-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-green-100 dark:border-green-900/30 shrink-0">
            {creator?.profilePhoto ? (
              <img src={creator.profilePhoto} alt="creator" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-green-500 to-teal-500 flex items-center justify-center text-4xl text-white font-bold">
                {creator?.name?.[0] || 'A'}
              </div>
            )}
          </div>
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center justify-center sm:justify-start gap-3">
              {creator?.name || 'AgriCreator'}
              <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider block sm:inline">
                {creator?.role || 'Creator'}
              </span>
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-lg mx-auto sm:mx-0">
              Welcome to my AgriShorts channel! Spreading knowledge and farming tips for a better harvest.
            </p>
            <div className="flex gap-6 mt-4 justify-center sm:justify-start font-bold">
              <div className="text-center">
                <p className="text-2xl text-gray-900 dark:text-white">{shorts.length}</p>
                <p className="text-xs text-gray-500 uppercase tracking-widest">Shorts</p>
              </div>
              <div className="text-center">
                <p className="text-2xl text-gray-900 dark:text-white flex items-center gap-1"><FiHeart className="text-red-500" /> {totalLikes}</p>
                <p className="text-xs text-gray-500 uppercase tracking-widest">Total Likes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Video Grid */}
        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-800 pb-2">Uploaded Shorts</h2>
        
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="aspect-[9/16] bg-gray-200 dark:bg-slate-800 rounded-xl animate-pulse" />)}
          </div>
        ) : shorts.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400 font-bold bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-gray-200 dark:border-slate-700">
            No shorts uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-4">
            {shorts.map((short) => {
              // Creating a cheap thumbnail using Cloudinary transform hack (getting frame at 1s or middle)
              const thumbnailUrl = short.videoUrl.replace(/\.[^/.]+$/, ".jpg").replace('/upload/', '/upload/so_0.5/');
              const isOwner = currentUser?._id === short.author._id;

              return (
                <div key={short._id} className="relative aspect-[9/16] bg-black rounded-xl overflow-hidden group cursor-pointer shadow-md hover:shadow-xl transition-all" onClick={() => navigate('/shorts?video=' + short._id)}>
                  
                  <img src={thumbnailUrl} alt="thumbnail" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                    <p className="text-white text-xs font-bold line-clamp-2 drop-shadow-md">{short.title}</p>
                  </div>

                  <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/60 rounded-full px-2 py-0.5 backdrop-blur-sm text-white text-[10px] font-bold">
                    <FiPlay /> {short.views || 0}
                  </div>

                  {isOwner && (
                    <button 
                      onClick={(e) => handleDelete(short._id, e)}
                      className="absolute top-2 left-2 bg-red-500/80 hover:bg-red-500 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm shadow-lg"
                      title="Delete Short"
                    >
                      <FiTrash2 className="text-xs" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default CreatorChannel;
