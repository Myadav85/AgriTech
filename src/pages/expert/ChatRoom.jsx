import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'
import { getSocket, joinRoom, sendMessage, sendTyping, initSocket } from '../../services/socket'
import { FiSend, FiVideo, FiVideoOff, FiPaperclip } from 'react-icons/fi'

const ChatRoom = () => {
  const { roomId } = useParams()
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [typingUser, setTypingUser] = useState(null)
  const messagesEndRef = useRef()

  useEffect(() => {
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col">
      <Navbar />
      <div className="flex flex-col flex-1 max-w-4xl mx-auto w-full pt-16">
        {/* Chat header */}
        <div className="glass border-b border-gray-100 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">Consultation Chat</h2>
            <p className="text-xs text-gray-400">Room: {roomId?.slice(-8)}</p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 hover:bg-primary-200 transition-all" title="Start Video Call"><FiVideo /></button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">💬</p>
              <p className="text-gray-400">Chat started. Say hello!</p>
            </div>
          )}
          {messages.map((msg, i) => {
            const isMe = msg.senderId === user._id
            return (
              <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl ${isMe ? 'bg-primary-600 text-white rounded-br-md' : 'bg-white dark:bg-slate-700 text-gray-800 dark:text-white rounded-bl-md shadow-sm'}`}>
                  {!isMe && <p className="text-xs font-bold text-primary-500 mb-1">{msg.senderName}</p>}
                  <p className="text-sm">{msg.content}</p>
                  <p className={`text-xs mt-1 ${isMe ? 'text-primary-200' : 'text-gray-400'}`}>{new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            )
          })}
          {typingUser && <p className="text-xs text-gray-400 italic">{typingUser} is typing...</p>}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="glass border-t border-gray-100 dark:border-slate-700 p-4">
          <div className="flex items-center gap-3">
            <button className="p-2 text-gray-400 hover:text-primary-600 transition-colors"><FiPaperclip /></button>
            <input value={input} onChange={e => handleTyping(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder="Type your message..." className="flex-1 input-field" />
            <button onClick={handleSend} disabled={!input.trim()} className="btn-primary p-2.5 rounded-xl"><FiSend /></button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatRoom
