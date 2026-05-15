import { useEffect, useRef } from 'react';

/**
 * Hook that tracks online users in a project via Socket.io
 * @param {Object} socket - Socket.io instance
 * @param {string} projectId - project ID to join
 * @param {Object} user - current user
 * @param {Function} onPresenceUpdate - callback(users[])
 */
export const usePresence = (socket, projectId, user, onPresenceUpdate) => {
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!socket || !projectId || !user) return;

    socket.emit('join-project', { projectId, user });

    socket.on('presence-update', ({ online }) => {
      onPresenceUpdate(online);
    });

    return () => {
      socket.emit('leave-project', projectId);
      socket.off('presence-update');
    };
  }, [socket, projectId, user]);

  const emitTypingStart = () => {
    if (!socket || !projectId) return;
    socket.emit('typing-start', { projectId, user });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing-stop', { projectId, user });
    }, 3000);
  };

  const emitTypingStop = () => {
    if (!socket || !projectId) return;
    clearTimeout(typingTimeoutRef.current);
    socket.emit('typing-stop', { projectId, user });
  };

  return { emitTypingStart, emitTypingStop };
};
