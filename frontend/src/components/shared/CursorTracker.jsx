import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MousePointer2 } from 'lucide-react';
import { getSocket } from '../../lib/socket';

export default function CursorTracker({ projectId, currentUser }) {
  const [cursors, setCursors] = useState({});
  const socket = getSocket();

  useEffect(() => {
    socket.on('cursor-update', ({ userId, name, position }) => {
      if (userId === currentUser?._id) return;
      setCursors((prev) => ({
        ...prev,
        [userId]: { name, position, lastUpdate: Date.now() },
      }));
    });

    const cleanup = setInterval(() => {
      const now = Date.now();
      setCursors((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((id) => {
          if (now - next[id].lastUpdate > 5000) delete next[id];
        });
        return next;
      });
    }, 5000);

    return () => {
      socket.off('cursor-update');
      clearInterval(cleanup);
    };
  }, [socket, currentUser]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      <AnimatePresence>
        {Object.entries(cursors).map(([id, cursor]) => (
          <motion.div
            key={id}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1, 
              x: cursor.position.x, 
              y: cursor.position.y 
            }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 200, mass: 0.5 }}
            className="absolute left-0 top-0 flex flex-col items-start"
          >
            <MousePointer2 size={18} className="text-indigo-500 fill-indigo-500 shadow-xl" />
            <div className="mt-1 px-2 py-1 rounded-md bg-indigo-500 text-white text-[10px] font-bold shadow-lg whitespace-nowrap">
              {cursor.name}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
