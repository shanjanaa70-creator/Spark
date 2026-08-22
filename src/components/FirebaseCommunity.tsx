import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, MessageSquare, Send, Heart, Trash2, User as UserIcon, LogIn, Lock } from 'lucide-react';
import { StationData, CosmicLog, UserProfile } from '../types';
import {
  listenToAuth,
  loginAnonymousUser,
  subscribeToUserProfile,
  recordVisitedStation,
  subscribeToStationLogs,
  addCosmicLog,
  deleteCosmicLog,
  likeCosmicLog,
  subscribeToStationReactionsCount,
  subscribeToUserReaction,
  toggleStationReaction
} from '../lib/firebaseService';

interface FirebaseCommunityProps {
  station: StationData;
}

export const FirebaseCommunity: React.FC<FirebaseCommunityProps> = ({ station }) => {
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [currentUserName, setCurrentUserName] = useState<string>('');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [logs, setLogs] = useState<CosmicLog[]>([]);
  const [reactionCount, setReactionCount] = useState<number>(0);
  const [hasReacted, setHasReacted] = useState<boolean>(false);
  
  const [isLogDrawerOpen, setIsLogDrawerOpen] = useState(false);
  const [newLogContent, setNewLogContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [isSettingName, setIsSettingName] = useState(false);

  // 1. Initialize user session (Auth or persistent local fallback)
  useEffect(() => {
    loginAnonymousUser().then((session) => {
      setCurrentUserId(session.uid);
      setCurrentUserName(session.displayName);
      setNameInput(session.displayName);
    });

    const unsub = listenToAuth((user) => {
      if (user) {
        setCurrentUserId(user.uid);
        if (user.displayName) {
          setCurrentUserName(user.displayName);
          setNameInput(user.displayName);
        }
      }
    });
    return () => unsub();
  }, []);

  // 2. User profile subscription & station visit tracking
  useEffect(() => {
    if (!currentUserId) return;
    const unsub = subscribeToUserProfile(currentUserId, (profile) => {
      setUserProfile(profile);
      if (profile?.displayName) {
        setCurrentUserName(profile.displayName);
        setNameInput(profile.displayName);
      }
    });

    // Record visit to current station in Firestore
    recordVisitedStation(currentUserId, station.id);

    return () => unsub();
  }, [currentUserId, station.id]);

  // 3. Station Logs subscription
  useEffect(() => {
    const unsub = subscribeToStationLogs(station.id, (fetchedLogs) => {
      setLogs(fetchedLogs);
    });
    return () => unsub();
  }, [station.id]);

  // 4. Station Resonance Reactions
  useEffect(() => {
    const unsubReactions = subscribeToStationReactionsCount(station.id, (count) => {
      setReactionCount(count);
    });

    const unsubUserReaction = currentUserId
      ? subscribeToUserReaction(station.id, currentUserId, (reacted) => {
          setHasReacted(reacted);
        })
      : () => {};

    return () => {
      unsubReactions();
      unsubUserReaction();
    };
  }, [station.id, currentUserId]);

  const handleToggleReaction = async () => {
    if (!currentUserId) return;
    await toggleStationReaction(station.id, currentUserId);
  };

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogContent.trim() || !currentUserId) return;

    setIsSubmitting(true);
    const author = userProfile?.displayName || currentUserName || 'Cosmic Traveler';
    await addCosmicLog(
      currentUserId,
      author,
      station.id,
      station.title,
      newLogContent.trim(),
      true
    );
    setNewLogContent('');
    setIsSubmitting(false);
  };

  const handleUpdateName = async () => {
    if (!nameInput.trim() || !currentUserId) return;
    const updated = await loginAnonymousUser(nameInput.trim());
    setCurrentUserName(updated.displayName);
    setIsSettingName(false);
  };

  return (
    <div className="w-full space-y-3 pointer-events-auto">
      {/* Community Resonance Bar */}
      <div className="glass-panel p-3 rounded-2xl border border-white/10 shadow-xl backdrop-blur-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleReaction}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              hasReacted
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/5'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${hasReacted ? 'fill-rose-400 text-rose-400' : ''}`} />
            <span>Resonate</span>
            <span className="font-mono-num ml-0.5 font-bold text-white">{reactionCount}</span>
          </button>

          <button
            onClick={() => setIsLogDrawerOpen(!isLogDrawerOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 transition-all"
          >
            <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
            <span>Cosmic Notes</span>
            <span className="font-mono-num ml-0.5 text-slate-400">({logs.length})</span>
          </button>
        </div>

        {/* User Identity Pill */}
        <div className="flex items-center gap-1 text-[11px] text-slate-400">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <button
            onClick={() => setIsSettingName(!isSettingName)}
            className="hover:text-slate-200 transition-colors truncate max-w-[90px]"
            title="Click to change your explorer moniker"
          >
            {userProfile?.displayName || 'Stargazer'}
          </button>
        </div>
      </div>

      {/* Explorer Moniker Edit Form */}
      <AnimatePresence>
        {isSettingName && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel p-3 rounded-xl border border-white/10 backdrop-blur-xl space-y-2 overflow-hidden"
          >
            <span className="text-[11px] text-slate-300 font-medium block">Customize Explorer Moniker:</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g., Nova Voyager"
                maxLength={24}
                className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                onClick={handleUpdateName}
                className="px-3 py-1 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs rounded-lg transition-colors"
              >
                Save
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cosmic Notes & Observation Log Drawer */}
      <AnimatePresence>
        {isLogDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="glass-panel p-3.5 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-2xl space-y-3 max-h-[300px] flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Observations for {station.title}
              </span>
              <span className="text-[10px] text-slate-400">Firebase Synchronized</span>
            </div>

            {/* List of Notes */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar text-xs">
              {logs.length === 0 ? (
                <div className="text-center py-4 text-slate-400 text-[11px] italic">
                  No explorer thoughts logged yet for this era. Leave the first one below!
                </div>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-xl bg-black/30 border border-white/5 space-y-1 group"
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-semibold text-cyan-300">{log.authorName}</span>
                      <div className="flex items-center gap-2">
                        <span>{new Date(log.createdAt).toLocaleDateString()}</span>
                        {currentUserId === log.userId && (
                          <button
                            onClick={() => deleteCosmicLog(log.id)}
                            className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Delete note"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-slate-200 text-xs leading-relaxed">{log.content}</p>
                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => likeCosmicLog(log.id)}
                        className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-rose-300 transition-colors"
                      >
                        <Heart className="w-3 h-3 text-rose-400/80" />
                        <span>{log.likesCount || 0}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add Note Form */}
            <form onSubmit={handleCreateLog} className="pt-2 border-t border-white/10 flex gap-2">
              <input
                type="text"
                value={newLogContent}
                onChange={(e) => setNewLogContent(e.target.value)}
                placeholder="Share a cosmic thought..."
                maxLength={140}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={isSubmitting || !newLogContent.trim()}
                className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 disabled:opacity-40 text-black font-semibold rounded-xl text-xs flex items-center gap-1 transition-all"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
