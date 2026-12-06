import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/client';

export const MessagesPage = ({ showToast }) => {
  const { user, unreadCount, refreshUnread } = useAuth();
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
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '48px' }}>
      <div className="dashboard-header" style={{ marginBottom: '18px' }}>
        <h1 style={{ color: '#FFFFFF' }}>
          Service Support <span style={{ color: '#E0AE4B' }}>Direct Workshop Chat</span>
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
          background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0%, rgba(8, 11, 18, 0.88) 45%, rgba(5, 7, 13, 0.96) 100%)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          border: '0.5px solid rgba(224, 174, 75, 0.42)',
          boxShadow: '0 14px 34px rgba(0, 0, 0, 0.62), 0 0 18px rgba(224, 174, 75, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.10)',
          borderRadius: '16px',
        }}
      >
        {/* Left Sidebar */}
        <div
          style={{
            borderRight: '1px solid rgba(255, 255, 255, 0.1)',
            background: 'rgba(255, 255, 255, 0.02)',
            padding: '16px',
          }}
        >
          <h3 style={{ fontSize: '0.78rem', color: '#9CA3AF', marginBottom: '14px', letterSpacing: '0.06em', fontWeight: 700 }}>
            {isTech ? 'CUSTOMER CONVERSATIONS' : 'ACTIVE CONVERSATIONS'}
          </h3>

          {isTech ? (
            // Technician sees list of owner threads with individual unread badges
            threads.length === 0 ? (
              <p style={{ fontSize: '0.82rem', color: '#9CA3AF' }}>No customer messages yet.</p>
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
                        background: isActive ? 'rgba(224, 174, 75, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                        border: isActive ? '1px solid rgba(224, 174, 75, 0.45)' : '1px solid rgba(255, 255, 255, 0.06)',
                        transition: 'var(--transition-fast)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <i className="fa-solid fa-circle" style={{ fontSize: '0.5rem', color: '#22C55E' }}></i>
                          <strong style={{ fontSize: '0.88rem', color: isActive ? '#FFFFFF' : '#E5E7EB' }}>{t.ownerName}</strong>
                        </div>
                        {t.unreadCount > 0 && (
                          <span className="nav-unread-badge" style={{ margin: 0, fontSize: '0.62rem', height: '16px', minWidth: '16px' }}>
                            {t.unreadCount}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: isActive ? '#D1D5DB' : '#9CA3AF', marginTop: '4px', marginLeft: '16px' }}>
                        {t.lastMessage?.text?.slice(0, 36)}{t.lastMessage?.text?.length > 36 ? '…' : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            // Owner sees single CarCareX Central Workshop entry
            <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(224, 174, 75, 0.12)', border: '1px solid rgba(224, 174, 75, 0.45)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="fa-solid fa-circle" style={{ fontSize: '0.5rem', color: '#22C55E' }}></i>
                  <strong style={{ fontSize: '0.88rem', color: '#FFFFFF' }}>Speed Auto Care Workshop</strong>
                </div>
                {unreadCount > 0 && (
                  <span className="nav-unread-badge" style={{ margin: 0, fontSize: '0.62rem', height: '16px', minWidth: '16px' }}>
                    {unreadCount}
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.73rem', color: '#D1D5DB', marginTop: '4px', marginLeft: '16px' }}>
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
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(11, 15, 23, 0.72)',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'rgba(224, 174, 75, 0.14)',
                border: '1px solid rgba(224, 174, 75, 0.35)',
                color: '#E0AE4B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.1rem',
              }}
            >
              <i className="fa-solid fa-headset"></i>
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#FFFFFF' }}>
                {isTech
                  ? (threads.find(t => t.ownerId === selectedOwnerId)?.ownerName || 'Customer Support Thread')
                  : 'Speed Auto Care Workshop'}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>
                {isTech ? 'Vehicle Owner' : 'Official Support'}
              </div>
            </div>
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
              background: 'rgba(7, 11, 20, 0.45)',
            }}
          >
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: '#9CA3AF', marginTop: '40px' }}>
                <i className="fa-regular fa-comments" style={{ fontSize: '2rem', marginBottom: '12px', color: '#E0AE4B', display: 'block' }}></i>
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
                    <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#E0AE4B', marginBottom: '3px', marginLeft: '2px' }}>
                      {displayName} · {roleLabel}
                    </div>
                  )}
                  <div
                    style={{
                      background: mine ? 'rgba(224, 174, 75, 0.18)' : 'rgba(255, 255, 255, 0.07)',
                      border: mine ? '1px solid rgba(224, 174, 75, 0.35)' : '1px solid rgba(255, 255, 255, 0.1)',
                      color: mine ? '#FFFFFF' : '#F3F4F6',
                      padding: '11px 15px',
                      borderRadius: mine
                        ? '14px 14px 4px 14px'
                        : '4px 14px 14px 14px',
                    }}
                  >
                    <div style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>{m.text}</div>
                    <div style={{ fontSize: '0.65rem', color: 'rgba(255, 255, 255, 0.55)', textAlign: 'right', marginTop: '5px' }}>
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
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              gap: '12px',
              background: 'rgba(11, 15, 23, 0.72)',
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
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.12)',
              }}
            />
            <button
              type="submit"
              className="btn btn-primary"
              style={{ padding: '0 24px', background: '#DAA521', color: '#0B0F17' }}
              disabled={sending || (isTech && !selectedOwnerId)}
            >
              <i className="fa-solid fa-paper-plane" style={{ color: '#0B0F17' }}></i>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
