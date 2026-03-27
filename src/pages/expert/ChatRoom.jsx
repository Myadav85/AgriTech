import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import Navbar from '../../components/Navbar'
import VideoChat from '../../components/VideoChat'
import { getSocket, joinRoom, sendMessage, sendTyping, initSocket } from '../../services/socket'
import { FiSend, FiVideo, FiVideoOff, FiPaperclip, FiInfo, FiChevronLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'

const ChatRoom = () => {
  const { roomId } = useParams()
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [typingUser, setTypingUser] = useState(null)
  
  const [roomDetails, setRoomDetails] = useState(null)
  const [agoraAppId, setAgoraAppId] = useState(null)
  const [videoActive, setVideoActive] = useState(false)
  
  const messagesEndRef = useRef()

  useEffect(() => {
    // Fetch room details for security & Agora config
    api.get(`/auth/chat/room-details/${roomId}`).then(res => {
       setRoomDetails(res.data.data.consultation)
       setAgoraAppId(res.data.data.agoraAppId)
    }).catch(err => {
       toast.error(err.response?.data?.message || 'Access Denied / Room Invalid')
    })

    const socket = initSocket(user._id)
    joinRoom(roomId, user._id)

    socket.on('message:receive', (msg) => setMessages(prev => [...prev, msg]))
    socket.on('typing:start', ({ userName }) => setTypingUser(userName))
    socket.on('typing:stop', () => setTypingUser(null))

    return () => {
      socket.off('message:receive')
      socket.off('typing:start')
      socket.off('typing:stop')
    }
  }, [roomId, user._id])

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const handleSend = () => {
    if (!input.trim()) return
    sendMessage(roomId, input, user._id, user.name)
    setInput('')
    sendTyping(roomId, user._id, user.name, false)
  }

  const handleTyping = (val) => {
    setInput(val)
    if (!typing) { setTyping(true); sendTyping(roomId, user._id, user.name, true) }
    clearTimeout(window._typingTimeout)
    window._typingTimeout = setTimeout(() => { setTyping(false); sendTyping(roomId, user._id, user.name, false) }, 1500)
  }

  const startVideo = () => {
    if (roomDetails?.mode === 'chat') {
       return toast.error('This consultation was booked for text chat only.');
    }
    if (!roomDetails?.agoraToken) {
       return toast.error('Agora Token generation pending or missing for this room.');
    }
    setVideoActive(true);
  }

  const partner = roomDetails ? (user.role === 'farmer' ? roomDetails.expert : roomDetails.farmer) : null;

  return (
    <div className="h-screen bg-gray-50 dark:bg-slate-900 flex flex-col overflow-hidden">
      <Navbar />
      <div className={`flex-1 max-w-[1400px] mx-auto w-full pt-20 pb-4 px-4 flex flex-col md:flex-row gap-4 h-full ${videoActive ? 'lg:px-4' : 'lg:px-20'}`}>
        
        {/* HYBRID VIDEO SECTION */}
        {videoActive && roomDetails && agoraAppId && (
          <div className="h-[45vh] md:h-full md:flex-1 order-1 flex flex-col rounded-2xl shadow-2xl animate-fade-in relative z-10 w-full min-h-0 border border-slate-700">
            <VideoChat 
              appId={agoraAppId} 
              channelName={roomDetails.roomId} 
              token={roomDetails.agoraToken} 
              uid={null} 
              onLeave={() => setVideoActive(false)} 
            />
          </div>
        )}

        {/* CHAT INTERFACE */}
        <div className={`flex flex-col border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-xl rounded-2xl order-2 min-h-0 transition-all duration-300 ${videoActive ? 'h-[50vh] md:h-full w-full md:w-[400px]' : 'h-full w-full max-w-4xl mx-auto'}`}>
          
          {/* Header */}
          <div className="border-b border-gray-100 dark:border-slate-700 px-6 py-4 flex items-center justify-between bg-gray-50 dark:bg-slate-800 rounded-t-2xl">
            <div className="flex items-center gap-4">
              <Link to={user.role === 'farmer' ? '/farmer/consult-expert' : '/expert/consultations'} className="p-2 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                 <FiChevronLeft className="text-xl" />
              </Link>
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  {partner ? (user.role === 'farmer' ? `Dr. ${partner.name}` : `Farmer: ${partner.name}`) : 'Consultation'}
                </h2>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="text-green-500 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse mr-0.5"></span> Live Room</span>
                  <span className="text-gray-400">|</span>
                  <span className="text-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 border border-indigo-100 dark:border-indigo-800 rounded-md">Mode: {roomDetails?.mode?.toUpperCase() || 'CHAT'}</span>
                  <span className="text-gray-400">|</span>
                  <span className="text-gray-400 dark:text-gray-500">{roomId?.slice(-6)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              {!videoActive && (
                <button 
                  onClick={startVideo} 
                  disabled={roomDetails?.mode === 'chat'}
                  className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 group text-sm ${roomDetails?.mode === 'chat' ? 'bg-gray-200 text-gray-400 dark:bg-slate-700 dark:text-gray-500 cursor-not-allowed' : 'bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-500/20'}`}
                  title={roomDetails?.mode === 'chat' ? 'This is a Text Chat Only session' : 'Join Video'}
                >
                  <FiVideo className={`text-lg ${roomDetails?.mode !== 'chat' && 'group-hover:scale-110 transition-transform'}`} /> Join Conf Video
                </button>
              )}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-gray-50/50 dark:bg-slate-900/50">
            {messages.length === 0 && (
              <div className="text-center py-10 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-gray-200 dark:border-slate-700 m-2">
                <p className="text-4xl mb-3">💬</p>
                <p className="text-gray-500 dark:text-gray-400 font-medium">Session started. Direct messages are encrypted.</p>
                {roomDetails?.topic && <p className="text-xs text-primary-500 mt-2 font-bold bg-primary-50 dark:bg-primary-900/20 inline-block px-3 py-1 rounded-full">Topic: {roomDetails.topic}</p>}
              </div>
            )}
            
            {messages.map((msg, i) => {
              const isMe = msg.senderId === user._id
              return (
                <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl ${isMe ? 'bg-primary-600 text-white rounded-br-sm shadow-md shadow-primary-500/10' : 'bg-white dark:bg-slate-700 text-gray-800 dark:text-white rounded-bl-sm shadow-sm border border-gray-100 dark:border-slate-600'}`}>
                    {!isMe && <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">{msg.senderName}</p>}
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <p className={`text-[10px] mt-1.5 text-right font-medium ${isMe ? 'text-primary-200' : 'text-gray-400'}`}>
                      {new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              )
            })}
            
            {typingUser && (
              <div className="flex justify-start">
                 <div className="bg-white dark:bg-slate-700 px-4 py-2 rounded-2xl rounded-bl-sm border border-gray-100 dark:border-slate-600 shadow-sm flex items-center gap-2">
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{typingUser} typing...</span>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-2" />
          </div>

          {/* Input Box */}
          <div className="bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 p-4">
            <div className="flex items-end gap-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 p-2 rounded-2xl focus-within:ring-2 focus-within:ring-primary-500/20 transition-all">
              <button title="Attach Crop Details" className="p-3 text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-xl transition-all"><FiPaperclip className="text-lg" /></button>
              <textarea 
                value={input} 
                onChange={e => handleTyping(e.target.value)}
                onKeyDown={e => {
                   if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                   }
                }}
                rows={input.split('\n').length > 1 ? 2 : 1}
                placeholder="Message securely..." 
                className="flex-1 bg-transparent border-0 focus:ring-0 resize-none text-sm py-3 text-gray-800 dark:text-white placeholder-gray-400" 
              />
              <button onClick={handleSend} disabled={!input.trim()} className="btn-primary p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed">
                <FiSend className="text-lg" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default ChatRoom
