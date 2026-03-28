import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/Navbar';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiHeart, FiMessageCircle, FiShare2, FiPlus, FiMusic, FiX, FiSend } from 'react-icons/fi';
import { useNavigate, Link } from 'react-router-dom';

const ShortVideo = ({ short, onLike, isPlaying }) => {
  const videoRef = useRef(null);
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(short.likes?.length || 0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(short.comments || []);
  const [newComment, setNewComment] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    if (short.likes?.includes(user?._id)) {
      setLiked(true);
    }
  }, [short, user]);

  useEffect(() => {
    if (isPlaying) {
      videoRef.current?.play().catch(console.error);
    } else {
      videoRef.current?.pause();
    }
  }, [isPlaying]);

  const handleLike = async () => {
    try {
      setLiked(!liked);
      setLikesCount(liked ? likesCount - 1 : likesCount + 1);
      await onLike(short._id);
    } catch {
      setLiked(liked);
      setLikesCount(liked ? likesCount + 1 : likesCount - 1);
    }
  };

  const handleShare = async () => {
    const url = window.location.origin + '/shorts?video=' + short._id;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `AgriShort: ${short.title}`,
          text: `Check out this amazing short by ${short.author.name}!`,
          url: url
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard! 📋');
      }
    } catch (err) {
      console.log('Error sharing:', err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const commentText = newComment;
    setNewComment('');
    
    try {
      const { data } = await api.post(`/shorts/${short._id}/comment`, { text: commentText });
      setComments([...comments, data.data.comment]);
    } catch (err) {
      toast.error('Failed to post comment');
      setNewComment(commentText); // restore
    }
  };

  const togglePlay = () => {
    if (videoRef.current?.paused) {
      videoRef.current.play();
    } else {
      videoRef.current?.pause();
    }
  };

  return (
    <div className="relative w-full h-full sm:h-[90vh] sm:rounded-3xl sm:max-w-md sm:mx-auto bg-black overflow-hidden snap-start shrink-0 flex items-center justify-center">
      {/* Video */}
      <video
        ref={videoRef}
        src={short.videoUrl}
        loop
        playsInline
        onClick={togglePlay}
        className="w-full h-full object-cover sm:rounded-3xl cursor-pointer"
      />

      {/* Floating Right Actions */}
      <div className="absolute right-4 bottom-24 flex flex-col items-center gap-6 z-20">
        <button onClick={handleLike} className="flex flex-col items-center group">
          <div className="bg-black/30 p-3 rounded-full backdrop-blur-md transition-transform group-hover:scale-110">
            <FiHeart className={`text-2xl transition-colors ${liked ? 'text-red-500 fill-red-500' : 'text-white'}`} />
          </div>
          <span className="text-white text-xs font-bold mt-1 drop-shadow-md">{likesCount}</span>
        </button>
        
        <button onClick={() => setShowComments(true)} className="flex flex-col items-center group">
          <div className="bg-black/30 p-3 rounded-full backdrop-blur-md transition-transform group-hover:scale-110">
            <FiMessageCircle className="text-white text-2xl" />
          </div>
          <span className="text-white text-xs font-bold mt-1 drop-shadow-md">{comments.length}</span>
        </button>
        
        <button onClick={handleShare} className="flex flex-col items-center group">
          <div className="bg-black/30 p-3 rounded-full backdrop-blur-md transition-transform group-hover:scale-110">
            <FiShare2 className="text-white text-2xl" />
          </div>
          <span className="text-white text-xs font-bold mt-1 drop-shadow-md">Share</span>
        </button>

        {/* Author Avatar Link to Creator Channel */}
        <button onClick={() => navigate(`/shorts/channel/${short.author?._id}`)} className="mt-4 border-2 border-white rounded-full p-0.5 overflow-hidden w-12 h-12 hover:scale-110 transition-transform">
          {short.author?.profilePhoto ? (
            <img src={short.author.profilePhoto} alt="author" className="w-full h-full rounded-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-green-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
              {short.author?.name?.[0]}
            </div>
          )}
        </button>
      </div>

      {/* Floating Bottom Info */}
      <div className="absolute bottom-6 left-4 right-20 z-20">
        <button onClick={() => navigate(`/shorts/channel/${short.author?._id}`)} className="text-white font-bold text-lg flex items-center gap-2 drop-shadow-md hover:underline">
          @{short.author?.name}
          <span className="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full no-underline">{short.author?.role}</span>
        </button>
        <p className="text-white/90 text-sm mt-2 line-clamp-2 drop-shadow-md">{short.title}</p>
        {short.description && <p className="text-white/70 text-xs mt-1 line-clamp-1">{short.description}</p>}
        {short.category && (
          <div className="mt-3 flex items-center gap-2">
            <FiMusic className="text-white animate-spin-slow" />
            <span className="text-white text-xs font-semibold bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">
              {short.category}
            </span>
          </div>
        )}
      </div>

      {/* Comments Panel Slider */}
      {showComments && (
        <div className="absolute inset-0 z-30 flex flex-col justify-end">
          {/* Clickaway backdrop */}
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowComments(false)} />
          
          <div className="bg-white dark:bg-slate-900 w-full h-2/3 md:h-3/4 rounded-t-3xl relative flex flex-col sm:max-w-md sm:mx-auto shadow-2xl animate-slide-up">
            <div className="flex justify-between items-center p-4 border-b dark:border-slate-800">
              <h3 className="font-bold text-lg dark:text-white">{comments.length} Comments</h3>
              <button onClick={() => setShowComments(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full dark:text-gray-300">
                <FiX className="text-xl" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {comments.length === 0 ? (
                <div className="text-center text-gray-500 dark:text-gray-400 mt-10 font-medium">Be the first to comment! 🌿</div>
              ) : (
                comments.map((comment, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900 flex-shrink-0 flex items-center justify-center overflow-hidden">
                      {comment.user?.profilePhoto ? (
                        <img src={comment.user.profilePhoto} alt="user" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-green-700 dark:text-green-300 font-bold text-xs">{comment.user?.name?.[0]}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-bold">{comment.user?.name}</p>
                      <p className="text-sm text-gray-800 dark:text-gray-200 mt-0.5">{comment.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleComment} className="p-4 border-t dark:border-slate-800 flex gap-2 w-full bg-white dark:bg-slate-900 pb-8 sm:pb-4">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-gray-100 dark:bg-slate-800 dark:text-white rounded-full px-4 outline-none border-none focus:ring-2 focus:ring-green-500"
              />
              <button type="submit" disabled={!newComment.trim()} className="bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white w-10 h-10 rounded-full flex items-center justify-center transition-colors">
                <FiSend />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bottom Gradient for readability */}
      <div className="absolute bottom-0 w-full h-2/5 bg-gradient-to-t from-black/90 to-transparent pointer-events-none z-10 sm:rounded-b-3xl" />
    </div>
  );
};

const UploadModal = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: 'Farming Tips' });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusText, setStatusText] = useState('');

  if (!isOpen) return null;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a video');
    
    // Check file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      return toast.error('Video must be under 50MB');
    }

    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', form.title);
    formData.append('description', form.description);
    formData.append('category', form.category);

    setUploadProgress(1); // start
    setStatusText('Sending to Server...');
    
    try {
      await api.post('/shorts/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 0, // Remove 30s timeout for large video uploads
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          // Only show up to 90% via standard upload. The last 10% is AI processing time.
          const visualProgress = percentCompleted > 90 ? 90 : percentCompleted;
          setUploadProgress(visualProgress);
          
          if (percentCompleted >= 100) {
            setStatusText('Wait... Cloudinary & AI Moderator are reviewing your video (Secs/Mins) ⏳');
          }
        }
      });
      setUploadProgress(100);
      setStatusText('Success!');
      toast.success('Short uploaded successfully!');
      
      setTimeout(() => {
        onSuccess();
        onClose();
        setUploadProgress(0);
      }, 1000);

    } catch (err) {
      setUploadProgress(0);
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-fade-in border border-gray-100 dark:border-slate-800">
        <div className="p-5 flex justify-between items-center border-b border-gray-100 dark:border-slate-800">
          <h2 className="text-xl font-bold dark:text-white">Upload AgriShort 📹</h2>
          {!uploadProgress && (
            <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-all">
              <FiX className="text-xl dark:text-white" />
            </button>
          )}
        </div>
        <form onSubmit={handleUpload} className="p-6 space-y-4">
          <div className="border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-2xl p-8 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors relative">
            <input type="file" accept="video/mp4,video/webm,video/mov" onChange={e => setFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" required disabled={uploadProgress > 0} />
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <FiPlus className="text-3xl text-green-600 dark:text-green-400" />
              </div>
              <p className="font-semibold text-gray-700 dark:text-gray-300">
                {file ? file.name : 'Select Video (Max 50MB)'}
              </p>
              <p className="text-xs text-gray-500">MP4, WEBM, MOV</p>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Title</label>
            <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="E.g., Magic Fertilizer Trick!" className="input-field mt-1" required maxLength={50} disabled={uploadProgress > 0} />
          </div>
          <div>
            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Description</label>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Tell us more about this technique..." className="input-field mt-1 resize-none" rows="2" disabled={uploadProgress > 0} />
          </div>
          
          {uploadProgress > 0 ? (
            <div className="w-full pt-4">
              <div className="flex justify-between text-xs font-bold text-green-600 dark:text-green-400 mb-1">
                <span>{statusText}</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden shadow-inner">
                <div 
                  className="bg-gradient-to-r from-green-500 to-teal-500 h-3 rounded-full transition-all duration-300 ease-out" 
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          ) : (
             <button type="submit" disabled={!file} className="w-full mt-2 py-4 rounded-xl text-white font-bold bg-gradient-to-r from-green-500 to-teal-600 hover:scale-[1.02] transition-transform shadow-xl shadow-green-500/20 disabled:scale-100 disabled:opacity-50">
               Post Short 🚀
             </button>
          )}

        </form>
      </div>
    </div>
  );
};

const ShortsFeed = () => {
  const [shorts, setShorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeVideoId, setActiveVideoId] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const feedRef = useRef(null);

  const fetchShorts = async () => {
    try {
      const { data } = await api.get('/shorts');
      setShorts(data.data.shorts);
      if (data.data.shorts.length > 0 && !activeVideoId) {
        setActiveVideoId(data.data.shorts[0]._id);
      }
    } catch (err) {
      toast.error('Failed to load shorts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShorts();
  }, []);

  // Intersection Observer for Auto-Play logic
  useEffect(() => {
    if (!feedRef.current || shorts.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const videoId = entry.target.getAttribute('data-id');
          setActiveVideoId(videoId);
        }
      });
    }, {
      root: feedRef.current,
      threshold: 0.7 
    });

    const elements = feedRef.current.querySelectorAll('.short-container');
    elements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, [shorts]);

  const handleLike = async (id) => {
    await api.put(`/shorts/${id}/like`);
  };

  return (
    <div className="h-screen w-full bg-black sm:bg-slate-900 flex flex-col relative overflow-hidden">
      {/* Mobile Navbar Overlay */}
      <div className="absolute top-0 w-full z-50 p-4 bg-gradient-to-b from-black/80 to-transparent flex justify-between items-center sm:hidden">
        <h1 className="text-white font-black text-2xl drop-shadow-lg">AgriShorts</h1>
        <button onClick={() => setShowUpload(true)} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors">
          <FiPlus className="text-lg" />
        </button>
      </div>

      {/* Desktop Navbar integration */}
      <div className="hidden sm:block z-40 relative">
        <Navbar />
      </div>

      <div className="flex-1 flex justify-center h-full w-full relative sm:py-6 sm:overflow-hidden">
        
        {/* Scroll Container */}
        <div 
          ref={feedRef}
          className="h-full w-full sm:h-[90vh] sm:w-[500px] overflow-y-scroll snap-y snap-mandatory scrollbar-hide flex flex-col items-center sm:shadow-2xl"
        >
          {loading ? (
            <div className="h-full w-full flex items-center justify-center text-white">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent" />
            </div>
          ) : shorts.length === 0 ? (
            <div className="h-full w-full flex flex-col items-center justify-center text-white">
              <p className="text-6xl mb-4">🌾</p>
              <h2 className="text-xl font-bold">No Shorts Yet</h2>
              <p className="text-gray-400 pb-10">Be the first to upload an AgriShort!</p>
              <button onClick={() => setShowUpload(true)} className="mt-4 px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-colors shadow-lg">
                Upload Short
              </button>
            </div>
          ) : (
            shorts.map((short) => (
              <div 
                key={short._id} 
                data-id={short._id}
                className="short-container w-full h-full sm:h-[90vh] snap-start shrink-0 relative"
              >
                <ShortVideo 
                  short={short} 
                  isPlaying={activeVideoId === short._id} 
                  onLike={handleLike}
                />
              </div>
            ))
          )}
        </div>

        {/* Desktop Upload Button FAB */}
        <button 
          onClick={() => setShowUpload(true)}
          className="hidden sm:flex absolute right-10 bottom-10 z-50 bg-gradient-to-r from-green-500 to-teal-500 text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform hover:shadow-green-500/50 group"
          title="Upload Video"
        >
          <FiPlus className="text-3xl" />
        </button>

      </div>

      <UploadModal isOpen={showUpload} onClose={() => setShowUpload(false)} onSuccess={fetchShorts} />
    </div>
  );
};

export default ShortsFeed;
