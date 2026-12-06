import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/client';

export const MessagesPage = ({ showToast }) => {
  const { user, unreadCount, refreshUnread } = useAuth();
  const [chatTheme, setChatTheme] = useState(() => {
    try {
      return localStorage.getItem('carcarex_chat_theme') === 'day' ? 'day' : 'night';
    } catch (_) {
      return 'night';
    }
  });
  const isNight = chatTheme === 'night';
  const toggleChatTheme = () => {
    const next = isNight ? 'day' : 'night';
    setChatTheme(next);
    try {
      localStorage.setItem('carcarex_chat_theme', next);
    } catch (_) {}
  };
  const [messages, setMessages] = useState(() => API.getCached('messages_active') || []);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  // For technician: list of owner threads and selected thread
  const [threads, setThreads] = useState(() => API.getCached('messages_threads') || []);
  const [selectedOwnerId, setSelectedOwnerId] = useState(() => {
    const cachedThreads = API.getCached('messages_threads');
    return Array.isArray(cachedThreads) && cachedThreads.length > 0 ? cachedThreads[0].ownerId : null;
  });
  const messagesEndRef = useRef(null);
  const pollingRef = useRef(null);

  const selectedOwnerIdRef = useRef(selectedOwnerId);
  useEffect(() => {
    selectedOwnerIdRef.current = selectedOwnerId;
  }, [selectedOwnerId]);

  const isTech = user?.role === 'center' || user?.role === 'admin';

  useEffect(() => {
    if (isTech) {
      fetchThreads();
    } else {
      fetchOwnerMessages();
    }

    // Poll every 4 seconds for new messages
    pollingRef.current = setInterval(() => {
      if (isTech) {
        fetchThreads();
        if (selectedOwnerIdRef.current) {
          fetchThreadMessages(selectedOwnerIdRef.current);
        }
      } else {
        fetchOwnerMessages();
      }
    }, 4000);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [isTech]);

  // When technician selects a thread, load it immediately
  useEffect(() => {
    if (selectedOwnerId) {
      fetchThreadMessages(selectedOwnerId);
    }
  }, [selectedOwnerId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ── Mark as read when messages load and conversation is visible ──
  const markAsRead = async (ownerIdToMark, msgList) => {
    if (!ownerIdToMark || !msgList || msgList.length === 0) return;
    const lastMsg = msgList[msgList.length - 1];
    try {
      await API.post('/messages/mark-read', {
        ownerId: ownerIdToMark,
        lastMessageId: lastMsg._id,
      });
      refreshUnread?.();
    } catch (_) {}
  };

  const fetchOwnerMessages = async () => {
    try {
      const res = await API.get('/messages');
      if (Array.isArray(res)) {
        setMessages(res);
        API.setCached('messages_active', res);
        if (user) {
          markAsRead(user.id || user._id, res);
        }
      }
    } catch (_) {}
  };

  const fetchThreads = async () => {
    try {
      const res = await API.get('/messages/threads');
      if (Array.isArray(res)) {
        setThreads(res);
        API.setCached('messages_threads', res);
        if (res.length > 0 && !selectedOwnerId) {
          setSelectedOwnerId(res[0].ownerId);
        }
      }
    } catch (_) {}
  };

  const fetchThreadMessages = async (ownerId) => {
    try {
      const res = await API.get(`/messages/thread/${ownerId}`);
      if (Array.isArray(res)) {
        setMessages(res);
        API.setCached(`messages_thread_${ownerId}`, res);
        markAsRead(ownerId, res);
      }
    } catch (_) {}
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || sending) return;

    const text = inputText.trim();
    setInputText('');
    setSending(true);

    try {
      const payload = { text };
      if (isTech) {
        if (!selectedOwnerId) {
          showToast?.('Select a customer conversation first', 'warning');
          setSending(false);
          return;
        }
        payload.ownerId = selectedOwnerId;
      }
      const newMsg = await API.post('/messages', payload);
      setMessages(prev => [...prev, newMsg]);
      if (isTech) fetchThreads();
      refreshUnread?.();
    } catch (err) {
      showToast?.(err.message || 'Failed to send message', 'error');
      setInputText(text); // Restore on failure
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateStr) =>
    new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Determine if a message was sent by the current user
  const isMyMessage = (msg) => {
    const senderId = msg.senderId?._id || msg.senderId;
    const userId = user?.id || user?._id;
    return String(senderId) === String(userId);
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 72px)',
        background: isNight
          ? 'radial-gradient(circle at 50% 0%, rgba(224, 174, 75, 0.08) 0%, transparent 55%), linear-gradient(180deg, #090d16 0%, #060911 100%)'
          : 'linear-gradient(180deg, #F8FAFC 0%, #EEF2F6 100%)',
        transition: 'background 0.25s ease',
      }}
    >
      <div className="container" style={{ paddingTop: '24px', paddingBottom: '48px' }}>
        <div
          className="dashboard-header"
          style={{
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <h1 style={{ color: isNight ? '#FFFFFF' : '#0F172A', margin: 0 }}>
            Service Support <span style={{ color: isNight ? '#E0AE4B' : '#B45309' }}>Direct Workshop Chat</span>
          </h1>
        </div>

        <div
          className="glass-card"
          style={{
            display: 'grid',
            gridTemplateColumns: '280px 1fr',
            minHeight: '600px',
            padding: 0,
            overflow: 'hidden',
            background: isNight
              ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.07) 0%, rgba(12, 16, 26, 0.86) 45%, rgba(8, 11, 18, 0.95) 100%)'
              : '#FFFFFF',
            backdropFilter: isNight ? 'blur(14px)' : 'none',
            WebkitBackdropFilter: isNight ? 'blur(14px)' : 'none',
            border: isNight
              ? '1px solid rgba(224, 174, 75, 0.52)'
              : '1px solid rgba(217, 164, 65, 0.55)',
            boxShadow: isNight
              ? '0 18px 42px rgba(0, 0, 0, 0.68), 0 0 22px rgba(224, 174, 75, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.14)'
              : '0 16px 38px rgba(15, 23, 42, 0.10)',
            borderRadius: '16px',
            transition: 'background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
          }}
        >
          {/* Left Sidebar */}
          <div
            style={{
              borderRight: isNight ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
              background: isNight ? 'rgba(255, 255, 255, 0.02)' : '#F8FAFC',
              padding: '16px',
              transition: 'background 0.25s ease, border-color 0.25s ease',
            }}
          >
            <h3 style={{ fontSize: '0.78rem', color: isNight ? '#9CA3AF' : '#64748B', marginBottom: '14px', letterSpacing: '0.06em', fontWeight: 700 }}>
              {isTech ? 'CUSTOMER CONVERSATIONS' : 'ACTIVE CONVERSATIONS'}
            </h3>

            {isTech ? (
              // Technician sees list of owner threads with individual unread badges
              threads.length === 0 ? (
                <p style={{ fontSize: '0.82rem', color: isNight ? '#9CA3AF' : '#64748B' }}>No customer messages yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {threads.map(t => {
                    const isActive = selectedOwnerId === t.ownerId;
                    return (
                      <div
                        key={t.ownerId}
                        onClick={() => setSelectedOwnerId(t.ownerId)}
                        style={{
                          padding: '12px',
                          borderRadius: '10px',
                          cursor: 'pointer',
                          background: isActive
                            ? (isNight ? 'rgba(224, 174, 75, 0.14)' : 'rgba(224, 174, 75, 0.18)')
                            : (isNight ? 'rgba(255, 255, 255, 0.02)' : '#FFFFFF'),
                          border: isActive
                            ? '1px solid rgba(224, 174, 75, 0.52)'
                            : (isNight ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E2E8F0'),
                          transition: 'var(--transition-fast)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <i className="fa-solid fa-circle" style={{ fontSize: '0.5rem', color: '#22C55E' }}></i>
                            <strong style={{ fontSize: '0.88rem', color: isNight ? (isActive ? '#FFFFFF' : '#E5E7EB') : '#0F172A' }}>{t.ownerName}</strong>
                          </div>
                          {t.unreadCount > 0 && (
                            <span className="nav-unread-badge" style={{ margin: 0, fontSize: '0.62rem', height: '16px', minWidth: '16px' }}>
                              {t.unreadCount}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: isNight ? (isActive ? '#D1D5DB' : '#9CA3AF') : '#475569', marginTop: '4px', marginLeft: '16px' }}>
                          {t.lastMessage?.text?.slice(0, 36)}{t.lastMessage?.text?.length > 36 ? '…' : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              // Owner sees single CarCareX Central Workshop entry
              <div
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  background: isNight ? 'rgba(224, 174, 75, 0.14)' : 'rgba(224, 174, 75, 0.18)',
                  border: '1px solid rgba(224, 174, 75, 0.52)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className="fa-solid fa-circle" style={{ fontSize: '0.5rem', color: '#22C55E' }}></i>
                    <strong style={{ fontSize: '0.88rem', color: isNight ? '#FFFFFF' : '#0F172A' }}>Speed Auto Care Workshop</strong>
                  </div>
                  {unreadCount > 0 && (
                    <span className="nav-unread-badge" style={{ margin: 0, fontSize: '0.62rem', height: '16px', minWidth: '16px' }}>
                      {unreadCount}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.73rem', color: isNight ? '#D1D5DB' : '#475569', marginTop: '4px', marginLeft: '16px' }}>
                  Official Service &amp; Support
                </div>
              </div>
            )}
          </div>

          {/* Chat Area */}
          <div style={{ display: 'flex', flexDirection: 'column', height: '600px' }}>
            {/* Chat Header */}
            <div
              style={{
                padding: '14px 24px',
                borderBottom: isNight ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                background: isNight ? 'rgba(11, 15, 23, 0.72)' : '#FFFFFF',
                transition: 'background 0.25s ease, border-color 0.25s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: isNight ? 'rgba(224, 174, 75, 0.14)' : 'rgba(224, 174, 75, 0.18)',
                    border: '1px solid rgba(224, 174, 75, 0.45)',
                    color: isNight ? '#E0AE4B' : '#B45309',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.1rem',
                  }}
                >
                  <i className="fa-solid fa-headset"></i>
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: isNight ? '#FFFFFF' : '#0F172A' }}>
                    {isTech
                      ? (threads.find(t => t.ownerId === selectedOwnerId)?.ownerName || 'Customer Support Thread')
                      : 'Speed Auto Care Workshop'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: isNight ? '#9CA3AF' : '#64748B' }}>
                    {isTech ? 'Vehicle Owner' : 'Official Support'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleChatTheme}
                aria-label={`Switch to ${isNight ? 'Day' : 'Night'} mode`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '6px 13px',
                  borderRadius: '999px',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  border: isNight ? '1px solid rgba(224, 174, 75, 0.45)' : '1px solid rgba(180, 83, 9, 0.35)',
                  background: isNight ? 'rgba(255, 255, 255, 0.06)' : '#F8FAFC',
                  color: isNight ? '#E0AE4B' : '#0F172A',
                  transition: 'all 0.2s ease',
                }}
              >
                <i className={`fa-solid ${isNight ? 'fa-sun' : 'fa-moon'}`} style={{ color: isNight ? '#E0AE4B' : '#B45309' }}></i>
                <span>{isNight ? 'Day' : 'Night'}</span>
              </button>
            </div>

            {/* Messages Feed */}
            <div
              style={{
                flex: 1,
                padding: '20px 24px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                background: isNight ? 'rgba(7, 11, 20, 0.45)' : '#F1F5F9',
                transition: 'background 0.25s ease',
              }}
            >
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', color: isNight ? '#9CA3AF' : '#64748B', marginTop: '40px' }}>
                  <i className="fa-regular fa-comments" style={{ fontSize: '2rem', marginBottom: '12px', color: isNight ? '#E0AE4B' : '#B45309', display: 'block' }}></i>
                  <p style={{ fontSize: '0.88rem' }}>
                    {isTech && !selectedOwnerId
                      ? 'Select a customer thread to view messages.'
                      : 'Send a message to start the conversation.'}
                  </p>
                </div>
              )}

              {messages.map((m) => {
                const mine = isMyMessage(m);
                const displayName = mine ? 'You' : (m.senderName || m.senderId?.name || 'Support');
                const roleLabel = m.senderRole === 'center' ? 'Technician' : m.senderRole === 'admin' ? 'System Admin' : 'Owner';
                return (
                  <div
                    key={m._id}
                    style={{
                      alignSelf: mine ? 'flex-end' : 'flex-start',
                      maxWidth: '75%',
                    }}
                  >
                    {!mine && (
                      <div style={{ fontSize: '0.7rem', fontWeight: 600, color: isNight ? '#E0AE4B' : '#B45309', marginBottom: '3px', marginLeft: '2px' }}>
                        {displayName} · {roleLabel}
                      </div>
                    )}
                    <div
                      style={{
                        background: mine
                          ? (isNight ? 'rgba(224, 174, 75, 0.18)' : 'rgba(224, 174, 75, 0.22)')
                          : (isNight ? 'rgba(255, 255, 255, 0.07)' : '#FFFFFF'),
                        border: mine
                          ? (isNight ? '1px solid rgba(224, 174, 75, 0.35)' : '1px solid rgba(180, 83, 9, 0.35)')
                          : (isNight ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #CBD5E1'),
                        color: isNight ? (mine ? '#FFFFFF' : '#F3F4F6') : '#0F172A',
                        padding: '11px 15px',
                        borderRadius: mine
                          ? '14px 14px 4px 14px'
                          : '4px 14px 14px 14px',
                        boxShadow: isNight ? 'none' : '0 2px 6px rgba(15, 23, 42, 0.05)',
                      }}
                    >
                      <div style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>{m.text}</div>
                      <div style={{ fontSize: '0.65rem', color: isNight ? 'rgba(255, 255, 255, 0.55)' : '#64748B', textAlign: 'right', marginTop: '5px' }}>
                        {formatTime(m.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSend}
              style={{
                padding: '14px 24px',
                borderTop: isNight ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
                display: 'flex',
                gap: '12px',
                background: isNight ? 'rgba(11, 15, 23, 0.72)' : '#FFFFFF',
                transition: 'background 0.25s ease, border-color 0.25s ease',
              }}
            >
              <input
                type="text"
                className="form-control"
                placeholder={isTech && !selectedOwnerId ? 'Select a customer first...' : 'Type your message...'}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={sending || (isTech && !selectedOwnerId)}
                style={{
                  flex: 1,
                  background: isNight ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC',
                  color: isNight ? '#FFFFFF' : '#0F172A',
                  border: isNight ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #CBD5E1',
                }}
              />
              <button
                type="submit"
                className="btn btn-primary"
                style={{ padding: '0 24px', background: '#B57F00', color: '#0B0F17' }}
                disabled={sending || (isTech && !selectedOwnerId)}
              >
                <i className="fa-solid fa-paper-plane" style={{ color: '#0B0F17' }}></i>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
