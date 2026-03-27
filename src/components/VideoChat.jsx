import React, { useState, useEffect, useRef } from 'react';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { FiMic, FiMicOff, FiVideo, FiVideoOff, FiPhoneOff } from 'react-icons/fi';

const VideoChat = ({ appId, channelName, token, uid, onLeave }) => {
  const clientRef = useRef(null);
  const [localAudioTrack, setLocalAudioTrack] = useState(null);
  const [localVideoTrack, setLocalVideoTrack] = useState(null);
  const [isJoined, setIsJoined] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);

  useEffect(() => {
    let unmounted = false;
    const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
    clientRef.current = client;
    
    let audioTrack = null;
    let videoTrack = null;

    const initAgora = async () => {
      try {
        await client.join(appId, channelName, token, uid);
        
        audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
        videoTrack = await AgoraRTC.createCameraVideoTrack({ encoderConfig: '360p' });

        if (unmounted) {
          audioTrack.close();
          videoTrack.close();
          client.leave();
          return;
        }

        setLocalAudioTrack(audioTrack);
        setLocalVideoTrack(videoTrack);
        await client.publish([audioTrack, videoTrack]);
        videoTrack.play('local-player');
        setIsJoined(true);
      } catch (error) {
        if (!unmounted) {
          console.error('Failed to initialize Agora:', error);
          import('react-hot-toast').then(({ toast }) => toast.error(error.message || 'Error connecting or joining'));
        }
      }
    };

    const handleUserPublished = async (user, mediaType) => {
      await client.subscribe(user, mediaType);
      
      setRemoteUsers(prev => {
        if (!prev.find(u => u.uid === user.uid)) return [...prev, user];
        return prev;
      });

      if (mediaType === 'video') {
        setTimeout(() => {
           user.videoTrack?.play(`remote-player-${user.uid}`);
        }, 500); 
      }
      if (mediaType === 'audio') {
        user.audioTrack?.play();
      }
    };

    const handleUserUnpublished = (user, mediaType) => {
      if (mediaType === 'video' && user.videoTrack) user.videoTrack.stop();
      if (mediaType === 'audio' && user.audioTrack) user.audioTrack.stop();
    };

    const handleUserLeft = (user) => {
      setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
    };

    client.on('user-published', handleUserPublished);
    client.on('user-unpublished', handleUserUnpublished);
    client.on('user-left', handleUserLeft);

    initAgora();

    return () => {
      unmounted = true;
      client.off('user-published', handleUserPublished);
      client.off('user-unpublished', handleUserUnpublished);
      client.off('user-left', handleUserLeft);
      if (audioTrack) { audioTrack.stop(); audioTrack.close(); }
      if (videoTrack) { videoTrack.stop(); videoTrack.close(); }
      client.leave();
    };
  }, [appId, channelName, token, uid]);

  const toggleAudio = async () => {
    if (localAudioTrack) {
      await localAudioTrack.setMuted(audioEnabled);
      setAudioEnabled(!audioEnabled);
    }
  };

  const toggleVideo = async () => {
    if (localVideoTrack) {
      await localVideoTrack.setMuted(videoEnabled);
      setVideoEnabled(!videoEnabled);
    }
  };

  const leaveCall = () => {
    if (localAudioTrack) { localAudioTrack.stop(); localAudioTrack.close(); }
    if (localVideoTrack) { localVideoTrack.stop(); localVideoTrack.close(); }
    if (clientRef.current) clientRef.current.leave();
    setIsJoined(false);
    if (onLeave) onLeave();
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden relative w-full rounded-2xl md:rounded-l-2xl shadow-2xl">
      <div className="flex-1 relative flex items-center justify-center p-4">
         {remoteUsers.length === 0 ? (
           <div className="text-center animate-pulse">
             <div className="w-16 h-16 bg-slate-800 rounded-full mx-auto mb-3 flex items-center justify-center"><FiVideo className="text-2xl text-slate-500"/></div>
             <p className="text-slate-400 font-semibold">Waiting for other to join...</p>
           </div>
         ) : (
           <div className={`grid gap-4 w-full h-full ${remoteUsers.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
             {remoteUsers.map(user => (
               <div key={user.uid} className="relative bg-black rounded-xl overflow-hidden shadow-lg w-full h-full border border-slate-700/50">
                 <div id={`remote-player-${user.uid}`} className="w-full h-full object-cover"></div>
                 <span className="absolute bottom-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded-md backdrop-blur-sm font-semibold">Consultant</span>
               </div>
             ))}
           </div>
         )}
         
         {/* Local User Wrapper */}
         <div className="absolute bottom-6 right-6 w-32 h-44 sm:w-48 sm:h-64 bg-slate-800 rounded-xl overflow-hidden shadow-2xl shadow-black/50 border-2 border-slate-700 transition-all hover:scale-105 z-20">
            <div id="local-player" className={`w-full h-full object-cover ${!videoEnabled ? 'hidden' : ''}`}></div>
            {!videoEnabled && <div className="absolute inset-0 flex items-center justify-center text-slate-500 bg-slate-800"><FiVideoOff className="text-3xl" /></div>}
            <span className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-md backdrop-blur-sm font-semibold">You</span>
         </div>
      </div>

      <div className="h-20 bg-slate-800/90 backdrop-blur-md border-t border-slate-700 flex items-center justify-center gap-6 px-6 z-30">
         <button onClick={toggleAudio} className={`p-4 rounded-full transition-all ${audioEnabled ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20'}`}>
            {audioEnabled ? <FiMic className="text-xl" /> : <FiMicOff className="text-xl" />}
         </button>
         <button onClick={toggleVideo} className={`p-4 rounded-full transition-all ${videoEnabled ? 'bg-slate-700 text-white hover:bg-slate-600' : 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20'}`}>
            {videoEnabled ? <FiVideo className="text-xl" /> : <FiVideoOff className="text-xl" />}
         </button>
         <button onClick={leaveCall} className="py-3 px-8 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all shadow-lg shadow-red-500/30 flex items-center gap-2 font-bold ml-2">
            <FiPhoneOff className="text-xl" /> End Call
         </button>
      </div>
    </div>
  );
};

export default VideoChat;
