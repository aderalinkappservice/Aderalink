import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  LuSend,
  LuArrowLeft,
  LuShieldCheck,
  LuSearch,
  LuExternalLink,
  LuMessageSquare,
  LuCheck,
  LuCheckCheck,
  LuEllipsisVertical,
  LuPencil,
  LuTrash2,
  LuEraser,
  LuFlag,
  LuTriangleAlert,
  LuX,
} from 'react-icons/lu';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import BackToListings from '../components/BackToListings';
import './Messages.css';

const REPORT_REASONS = [
  {
    id: 'fraud_scam',
    label: 'Fraud or Financial Scam',
    desc: 'Asking for unverified wire transfers, deposits before seeing property, or suspicious payments.',
  },
  {
    id: 'harassment',
    label: 'Harassment or Abusive Behavior',
    desc: 'Threatening, offensive language, unwanted contact, or aggressive conduct.',
  },
  {
    id: 'offensive_behavior',
    label: 'Inappropriate or Offensive Content',
    desc: 'Vulgar text, inappropriate requests, or violating community respect standards.',
  },
  {
    id: 'fake_listing',
    label: 'Fake Listing or Impersonation',
    desc: 'The property does not exist or user is pretending to be someone they are not.',
  },
  {
    id: 'misleading_photos',
    label: 'Misleading Information',
    desc: 'Rental price, terms, or conditions drastically differ from what is shown.',
  },
  {
    id: 'spam',
    label: 'Spam or Unsolicited Promotion',
    desc: 'Repetitive messages, commercial ads, or irrelevant promotional links.',
  },
  {
    id: 'other',
    label: 'Other Reason',
    desc: 'Any other safety or trust issue not covered above.',
  },
];

export default function Messages() {
  const { user, token } = useAuth();
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);

  // Modal & Options State
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);
  const [editModal, setEditModal] = useState({ open: false, message: null, text: '' });
  const [deleteMsgModal, setDeleteMsgModal] = useState({ open: false, message: null });
  const [clearHistoryModalOpen, setClearHistoryModalOpen] = useState(false);
  const [deleteChatModalOpen, setDeleteChatModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('fraud_scam');
  const [reportDescription, setReportDescription] = useState('');
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const messagesEndRef = useRef(null);
  const optionsMenuRef = useRef(null);

  // Manage body class for mobile active chat (to hide main navbar and bottom nav)
  useEffect(() => {
    if (showMobileChat && activeConversation) {
      document.body.classList.add('mobile-chat-open');
    } else {
      document.body.classList.remove('mobile-chat-open');
    }
    return () => {
      document.body.classList.remove('mobile-chat-open');
    };
  }, [showMobileChat, activeConversation]);

  const handleMobileBack = () => {
    setShowMobileChat(false);
    setActiveConversation(null);
    setSearchParams({}, { replace: true });
  };

  const targetUserId = searchParams.get('user');
  const targetPropertyId = searchParams.get('property');
  const urlConversationId = searchParams.get('conversationId');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load conversations
  const loadConversations = useCallback(async () => {
    if (!token || !user) return;
    try {
      const data = await apiFetch('/chat/conversations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConversations(data || []);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoadingConversations(false);
    }
  }, [token, user]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const initChatRunningRef = useRef(false);

  // Handle URL params for initiating chat or opening direct conversation
  useEffect(() => {
    if (!token || !user) return;

    if (targetUserId) {
      if (initChatRunningRef.current) return;
      initChatRunningRef.current = true;

      // Initiate or fetch conversation with target user
      const initChat = async () => {
        try {
          const conv = await apiFetch('/chat/conversations', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              targetUserId,
              propertyId: targetPropertyId || undefined,
            }),
          });
          setActiveConversation(conv);
          setShowMobileChat(true);
          // Switch URL from ?user=... to ?conversationId=... to prevent duplicate triggering
          setSearchParams({ conversationId: conv._id }, { replace: true });
          loadConversations();
        } catch (err) {
          console.error('Failed to initialize conversation:', err);
        } finally {
          initChatRunningRef.current = false;
        }
      };
      initChat();
    } else if (urlConversationId && conversations.length > 0) {
      const found = conversations.find((c) => c._id === urlConversationId);
      if (found) {
        setActiveConversation(found);
        setShowMobileChat(true);
      }
    }
  }, [targetUserId, targetPropertyId, urlConversationId, conversations, token, user, loadConversations, setSearchParams]);

  // Load messages for active conversation
  const loadMessages = useCallback(
    async (isPolling = false) => {
      if (!token || !activeConversation?._id) return;
      if (!isPolling) setLoadingMessages(true);

      try {
        const data = await apiFetch(
          `/chat/conversations/${activeConversation._id}/messages`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setMessages(data || []);
        if (!isPolling) {
          setTimeout(scrollToBottom, 100);
        }

        // Instantly clear unread count for this active conversation in local state
        const currentUserId = user?._id || user?.id;
        if (currentUserId) {
          setConversations((prev) =>
            prev.map((c) =>
              c._id === activeConversation._id
                ? {
                    ...c,
                    unreadCounts: {
                      ...(c.unreadCounts || {}),
                      [currentUserId]: 0,
                    },
                  }
                : c
            )
          );
        }

        // Notify Navbar and NotificationDropdown so badges disappear immediately
        window.dispatchEvent(
          new CustomEvent('chatMessagesRead', {
            detail: { conversationId: activeConversation._id },
          })
        );
        window.dispatchEvent(new CustomEvent('notificationsUpdated'));
      } catch (err) {
        console.error('Failed to load messages:', err);
      } finally {
        if (!isPolling) setLoadingMessages(false);
      }
    },
    [activeConversation?._id, token, user]
  );

  useEffect(() => {
    if (activeConversation?._id) {
      loadMessages(false);
      // Polling for new messages every 4 seconds
      const pollTimer = setInterval(() => {
        loadMessages(true);
      }, 4000);
      return () => clearInterval(pollTimer);
    }
  }, [activeConversation?._id, loadMessages]);

  // Toast popup helper (replaces browser alerts)
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 4000);
  };

  // Close options menu on outside click
  useEffect(() => {
    if (!optionsMenuOpen) return undefined;
    const handleOutsideClick = (e) => {
      if (optionsMenuRef.current && !optionsMenuRef.current.contains(e.target)) {
        setOptionsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [optionsMenuOpen]);

  const handleSelectConversation = (conv) => {
    setActiveConversation(conv);
    setShowMobileChat(true);
    setSearchParams({ conversationId: conv._id });

    // Instantly remove unread badge on click
    const currentUserId = user?._id || user?.id;
    if (currentUserId) {
      setConversations((prev) =>
        prev.map((c) =>
          c._id === conv._id
            ? {
                ...c,
                unreadCounts: {
                  ...(c.unreadCounts || {}),
                  [currentUserId]: 0,
                },
              }
            : c
        )
      );
    }

    // Trigger instant navbar and notification clear
    window.dispatchEvent(
      new CustomEvent('chatMessagesRead', {
        detail: { conversationId: conv._id },
      })
    );
    window.dispatchEvent(new CustomEvent('notificationsUpdated'));
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConversation?._id || isSending) return;

    const textToSend = messageText.trim();
    setMessageText('');
    setIsSending(true);

    try {
      const sentMessage = await apiFetch(
        `/chat/conversations/${activeConversation._id}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ text: textToSend }),
        }
      );

      setMessages((prev) => [...prev, sentMessage]);
      setTimeout(scrollToBottom, 50);
      loadConversations();
    } catch (err) {
      showToast(err.message || t('Failed to send message'), 'error');
    } finally {
      setIsSending(false);
    }
  };

  // Save edited message
  const handleSaveEditMessage = async (e) => {
    e.preventDefault();
    if (!editModal.message || !editModal.text.trim() || isSubmittingModal) return;

    setIsSubmittingModal(true);
    try {
      const updated = await apiFetch(`/chat/messages/${editModal.message._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: editModal.text.trim() }),
      });

      setMessages((prev) =>
        prev.map((m) => (m._id === updated._id ? { ...m, ...updated } : m))
      );
      setEditModal({ open: false, message: null, text: '' });
      showToast(t('Message updated successfully'), 'success');
      loadConversations();
    } catch (err) {
      showToast(err.message || t('Failed to update message'), 'error');
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // Confirm delete individual message
  const handleConfirmDeleteMessage = async () => {
    if (!deleteMsgModal.message || isSubmittingModal) return;

    setIsSubmittingModal(true);
    try {
      await apiFetch(`/chat/messages/${deleteMsgModal.message._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMessages((prev) => prev.filter((m) => m._id !== deleteMsgModal.message._id));
      setDeleteMsgModal({ open: false, message: null });
      showToast(t('Message deleted successfully'), 'success');
      loadConversations();
    } catch (err) {
      showToast(err.message || t('Failed to delete message'), 'error');
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // Confirm clear history for active conversation
  const handleConfirmClearHistory = async () => {
    if (!activeConversation?._id || isSubmittingModal) return;

    setIsSubmittingModal(true);
    try {
      await apiFetch(`/chat/conversations/${activeConversation._id}/clear`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMessages([]);
      setClearHistoryModalOpen(false);
      showToast(t('Chat history cleared'), 'success');
      loadConversations();
    } catch (err) {
      showToast(err.message || t('Failed to clear history'), 'error');
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // Confirm delete active conversation in its entirety
  const handleConfirmDeleteChat = async () => {
    if (!activeConversation?._id || isSubmittingModal) return;

    setIsSubmittingModal(true);
    try {
      const deletedConvId = activeConversation._id;
      await apiFetch(`/chat/conversations/${deletedConvId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setConversations((prev) => prev.filter((c) => c._id !== deletedConvId));
      setActiveConversation(null);
      setMessages([]);
      setShowMobileChat(false);
      setSearchParams({}, { replace: true });
      setDeleteChatModalOpen(false);
      showToast(t('Conversation deleted'), 'success');
    } catch (err) {
      showToast(err.message || t('Failed to delete conversation'), 'error');
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // Confirm report user
  const handleConfirmReportUser = async (e) => {
    e.preventDefault();
    if (!recipient?._id || isSubmittingModal) return;

    setIsSubmittingModal(true);
    try {
      await apiFetch('/chat/report-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reportedUserId: recipient._id,
          reason: reportReason,
          description: reportDescription.trim(),
          conversationId: activeConversation?._id,
          propertyId: propertyContext?._id,
        }),
      });

      setReportModalOpen(false);
      setReportReason('fraud_scam');
      setReportDescription('');
      showToast(t('Report submitted successfully'), 'success');
    } catch (err) {
      showToast(err.message || t('Failed to submit report'), 'error');
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const getRecipient = (conv) => {
    return conv.participants?.find((p) => String(p._id) !== String(user?._id)) || {};
  };

  const filteredConversations = conversations.filter((c, index, self) => {
    const other = getRecipient(c);
    if (!other?._id) return false;

    // Ensure each participant account is only displayed once
    const firstIndex = self.findIndex((item) => {
      const itemOther = getRecipient(item);
      return String(itemOther?._id) === String(other._id);
    });
    if (firstIndex !== index) return false;

    const nameMatch = (other.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const propMatch = (c.property?.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    return nameMatch || propMatch;
  });

  if (!user) {
    return (
      <div className="messages-page">
        <div className="messages-login-prompt">
          <LuMessageSquare size={44} />
          <h2>{t('Please log in')}</h2>
          <p>{t('You need to be logged in to view and send messages.')}</p>
          <Link to="/login" className="primary-btn">
            {t('Login')}
          </Link>
        </div>
      </div>
    );
  }

  const recipient = activeConversation ? getRecipient(activeConversation) : null;
  const propertyContext = activeConversation?.property;
  const isRecipientLandlord = Boolean(
    recipient?.role?.includes('landlord') ||
    (propertyContext?.owner && (
      String(propertyContext.owner._id || propertyContext.owner) === String(recipient?._id)
    ))
  );

  return (
    <div className={`messages-page ${showMobileChat ? 'mobile-show-chat' : 'mobile-show-list'}`}>
      {/* Left Column: Conversations List */}
      <aside className="conversations-sidebar">
        <div className="conversations-header">
          <BackToListings label={t('Back to Explore')} to="/" style={{ marginBottom: '10px' }} />
          <h2>{t('Messages')}</h2>
        </div>

        <div className="conversations-search">
          <LuSearch size={16} />
          <input
            type="text"
            placeholder={t('Search conversations...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="conversations-list">
          {loadingConversations ? (
            <div className="conversations-loading">{t('Loading conversations...')}</div>
          ) : filteredConversations.length === 0 ? (
            <div className="conversations-empty">
              <LuMessageSquare size={36} />
              <p>{t('No conversations yet')}</p>
              <span>{t('Inquire about listings to start chatting with hosts.')}</span>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const other = getRecipient(conv);
              const isOtherLandlord = Boolean(
                other?.role?.includes('landlord') ||
                (conv.property?.owner && (
                  String(conv.property.owner._id || conv.property.owner) === String(other?._id)
                ))
              );
              const isSelected = activeConversation?._id === conv._id;
              const currentUserId = user?._id || user?.id;
              const unread =
                (conv.unreadCounts &&
                  currentUserId &&
                  (conv.unreadCounts[currentUserId] ||
                    conv.unreadCounts[String(currentUserId)])) ||
                0;

              return (
                <div
                  key={conv._id}
                  className={`conversation-item ${isSelected ? 'is-selected' : ''} ${
                    unread > 0 ? 'has-unread' : ''
                  }`}
                  onClick={() => handleSelectConversation(conv)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="conversation-avatar">
                    {other.avatar ? (
                      <img src={other.avatar} alt={other.name} />
                    ) : (
                      <span>{other.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                    )}
                    {other.isIdentityVerified && (
                      <span className="avatar-verified-badge" title={t('Verified Host')}>
                        <LuShieldCheck size={12} />
                      </span>
                    )}
                  </div>

                  <div className="conversation-content">
                    <div className="conversation-top-row">
                      <div className="conversation-name-wrap">
                        <strong className="conversation-name">{other.name || t('User')}</strong>
                        {isOtherLandlord && (
                          <span className="conversation-host-pill">{t('Host')}</span>
                        )}
                      </div>
                      <span className="conversation-time">
                        {conv.lastMessage?.createdAt
                          ? new Date(conv.lastMessage.createdAt).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                            })
                          : ''}
                      </span>
                    </div>

                    {conv.property && (
                      <div className="conversation-property-pill">
                        🏠 {conv.property.title}
                      </div>
                    )}

                    <div className="conversation-bottom-row">
                      <p className="conversation-snippet">
                        {conv.lastMessage?.text || <em>{t('New conversation')}</em>}
                      </p>
                      {unread > 0 && <span className="conversation-unread-pill">{unread}</span>}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Column: Chat Thread */}
      <main className="chat-thread-container">
        {activeConversation && recipient ? (
          <>
            {/* Chat Thread Header */}
            <div className="chat-thread-header">
              <button
                type="button"
                className="mobile-back-btn"
                onClick={handleMobileBack}
                aria-label={t('Back to conversations')}
              >
                <LuArrowLeft size={20} />
              </button>

              <div className="thread-recipient-info">
                <Link to={`/user/${recipient._id}`} className="thread-recipient-avatar">
                  {recipient.avatar ? (
                    <img src={recipient.avatar} alt={recipient.name} />
                  ) : (
                    <span>{recipient.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                  )}
                </Link>
                <div>
                  <div className="thread-recipient-name-row">
                    <Link to={`/user/${recipient._id}`} className="thread-recipient-name">
                      {recipient.name}
                    </Link>
                    {recipient.isIdentityVerified && (
                      <span className="verified-host-tag" title={t('Verified Host')}>
                        <LuShieldCheck size={13} /> {t('Verified')}
                      </span>
                    )}
                  </div>
                  <span className="thread-recipient-subtext">
                    {isRecipientLandlord ? t('Host / Landlord') : t('Tenant')}
                  </span>
                </div>
              </div>

              <div className="thread-header-right">
                {propertyContext && (
                  <div className="thread-property-card">
                    {propertyContext.images?.[0] && (
                      <img
                        src={normalizeImageUrl(propertyContext.images[0])}
                        alt={propertyContext.title}
                        className="thread-property-img"
                      />
                    )}
                    <div className="thread-property-details">
                      <strong className="thread-property-title">{propertyContext.title}</strong>
                      <span className="thread-property-price">
                        {Number(propertyContext.price).toLocaleString()} ETB/mo
                      </span>
                    </div>
                    <Link
                      to={`/property/${propertyContext._id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="thread-property-view-btn"
                      title={t('View Listing')}
                    >
                      <LuExternalLink size={14} />
                    </Link>
                  </div>
                )}

                <div className="thread-options-wrap" ref={optionsMenuRef}>
                  <button
                    type="button"
                    className="thread-options-btn"
                    onClick={() => setOptionsMenuOpen((prev) => !prev)}
                    title={t('Conversation Options')}
                    aria-label={t('Conversation Options')}
                  >
                    <LuEllipsisVertical size={20} />
                  </button>
                  {optionsMenuOpen && (
                    <div className="thread-options-menu">
                      <button
                        type="button"
                        className="thread-options-item"
                        onClick={() => {
                          setOptionsMenuOpen(false);
                          setClearHistoryModalOpen(true);
                        }}
                      >
                        <LuEraser size={16} />
                        <span>{t('Clear History')}</span>
                      </button>
                      <button
                        type="button"
                        className="thread-options-item danger"
                        onClick={() => {
                          setOptionsMenuOpen(false);
                          setDeleteChatModalOpen(true);
                        }}
                      >
                        <LuTrash2 size={16} />
                        <span>{t('Delete Chat')}</span>
                      </button>
                      <button
                        type="button"
                        className="thread-options-item warning"
                        onClick={() => {
                          setOptionsMenuOpen(false);
                          setReportModalOpen(true);
                        }}
                      >
                        <LuFlag size={16} />
                        <span>{t('Report Account')}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Chat Message Stream */}
            <div className="chat-messages-stream">
              {loadingMessages ? (
                <div className="messages-loading">{t('Loading conversation...')}</div>
              ) : messages.length === 0 ? (
                <div className="messages-empty-stream">
                  <div className="messages-empty-icon-wrap">
                    <LuMessageSquare size={32} />
                  </div>
                  <p>{t('No messages yet. Send a greeting to start chatting!')}</p>
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isSentByMe = String(msg.sender?._id || msg.sender) === String(user._id);
                  const isRead = msg.readBy?.length > 1;

                  return (
                    <div
                      key={msg._id || index}
                      className={`message-bubble-row ${isSentByMe ? 'sent' : 'received'}`}
                    >
                      {isSentByMe && (
                        <div className="message-actions-hover">
                          <button
                            type="button"
                            className="msg-action-btn edit"
                            onClick={() => setEditModal({ open: true, message: msg, text: msg.text })}
                            title={t('Edit Message')}
                            aria-label={t('Edit Message')}
                          >
                            <LuPencil size={13} />
                          </button>
                          <button
                            type="button"
                            className="msg-action-btn delete"
                            onClick={() => setDeleteMsgModal({ open: true, message: msg })}
                            title={t('Delete Message')}
                            aria-label={t('Delete Message')}
                          >
                            <LuTrash2 size={13} />
                          </button>
                        </div>
                      )}
                      <div className="message-bubble">
                        <p className="message-text">{msg.text}</p>
                        <div className="message-meta-row">
                          {msg.isEdited && (
                            <span className="message-edited-tag" title={msg.editedAt ? new Date(msg.editedAt).toLocaleString() : ''}>
                              ({t('edited')})
                            </span>
                          )}
                          <span className="message-time">
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {isSentByMe && (
                            <span className="message-read-status">
                              {isRead ? (
                                <LuCheckCheck size={14} className="read-icon double" />
                              ) : (
                                <LuCheck size={14} className="read-icon single" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input Bar */}
            <form className="chat-input-bar" onSubmit={handleSendMessage}>
              <textarea
                rows={1}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                placeholder={t('Type a message...')}
                className="chat-textarea"
              />
              <button
                type="submit"
                className="chat-send-btn"
                disabled={!messageText.trim() || isSending}
                title={t('Send message')}
                aria-label={t('Send message')}
              >
                <LuSend size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="no-chat-selected">
            <div className="no-chat-icon-circle">
              <LuMessageSquare size={44} />
            </div>
            <h3>{t('Your Direct Messages')}</h3>
            <p>
              {t(
                'Select a conversation from the sidebar or reach out directly to landlords on listing details pages.'
              )}
            </p>
          </div>
        )}
      </main>

      {/* ================= Custom Popups / Modals ================= */}

      {/* Edit Message Modal */}
      {editModal.open && (
        <div className="chat-modal-backdrop" onClick={() => setEditModal({ open: false, message: null, text: '' })}>
          <div className="chat-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="chat-modal-header">
              <div className="chat-modal-title-with-icon">
                <LuPencil size={20} />
                <h3>{t('Edit Message')}</h3>
              </div>
              <button
                type="button"
                className="chat-modal-close"
                onClick={() => setEditModal({ open: false, message: null, text: '' })}
              >
                <LuX size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveEditMessage}>
              <div className="chat-modal-body">
                <textarea
                  className="chat-modal-textarea"
                  value={editModal.text}
                  onChange={(e) => setEditModal((prev) => ({ ...prev, text: e.target.value }))}
                  rows={4}
                  required
                  autoFocus
                />
              </div>
              <div className="chat-modal-footer">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setEditModal({ open: false, message: null, text: '' })}
                >
                  {t('Cancel')}
                </button>
                <button type="submit" className="primary-btn" disabled={isSubmittingModal}>
                  {isSubmittingModal ? t('Saving...') : t('Save Changes')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Message Confirmation Modal */}
      {deleteMsgModal.open && (
        <div className="chat-modal-backdrop" onClick={() => setDeleteMsgModal({ open: false, message: null })}>
          <div className="chat-modal-content small" onClick={(e) => e.stopPropagation()}>
            <div className="chat-modal-header">
              <div className="chat-modal-title-with-icon danger">
                <LuTrash2 size={20} />
                <h3>{t('Delete Message')}</h3>
              </div>
              <button
                type="button"
                className="chat-modal-close"
                onClick={() => setDeleteMsgModal({ open: false, message: null })}
              >
                <LuX size={18} />
              </button>
            </div>
            <div className="chat-modal-body">
              <p>{t('Are you sure you want to delete this message?')}</p>
              <div className="delete-msg-preview">
                "{deleteMsgModal.message?.text}"
              </div>
            </div>
            <div className="chat-modal-footer">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setDeleteMsgModal({ open: false, message: null })}
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                className="danger-btn"
                onClick={handleConfirmDeleteMessage}
                disabled={isSubmittingModal}
              >
                {isSubmittingModal ? t('Deleting...') : t('Delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Chat History Modal */}
      {clearHistoryModalOpen && (
        <div className="chat-modal-backdrop" onClick={() => setClearHistoryModalOpen(false)}>
          <div className="chat-modal-content small" onClick={(e) => e.stopPropagation()}>
            <div className="chat-modal-header">
              <div className="chat-modal-title-with-icon warning">
                <LuEraser size={20} />
                <h3>{t('Clear Chat History')}</h3>
              </div>
              <button
                type="button"
                className="chat-modal-close"
                onClick={() => setClearHistoryModalOpen(false)}
              >
                <LuX size={18} />
              </button>
            </div>
            <div className="chat-modal-body">
              <p>{t('Clear all messages in this conversation? This action cannot be undone.')}</p>
            </div>
            <div className="chat-modal-footer">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setClearHistoryModalOpen(false)}
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                className="danger-btn"
                onClick={handleConfirmClearHistory}
                disabled={isSubmittingModal}
              >
                {isSubmittingModal ? t('Clearing...') : t('Clear All')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Entire Conversation Modal */}
      {deleteChatModalOpen && (
        <div className="chat-modal-backdrop" onClick={() => setDeleteChatModalOpen(false)}>
          <div className="chat-modal-content small" onClick={(e) => e.stopPropagation()}>
            <div className="chat-modal-header">
              <div className="chat-modal-title-with-icon danger">
                <LuTrash2 size={20} />
                <h3>{t('Delete Conversation')}</h3>
              </div>
              <button
                type="button"
                className="chat-modal-close"
                onClick={() => setDeleteChatModalOpen(false)}
              >
                <LuX size={18} />
              </button>
            </div>
            <div className="chat-modal-body">
              <p>{t('Delete this conversation permanently? All message history will be removed.')}</p>
            </div>
            <div className="chat-modal-footer">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setDeleteChatModalOpen(false)}
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                className="danger-btn"
                onClick={handleConfirmDeleteChat}
                disabled={isSubmittingModal}
              >
                {isSubmittingModal ? t('Deleting...') : t('Delete Conversation')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report User Account Modal */}
      {reportModalOpen && (
        <div className="chat-modal-backdrop" onClick={() => setReportModalOpen(false)}>
          <div className="chat-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="chat-modal-header">
              <div className="chat-modal-title-with-icon warning">
                <LuFlag size={20} />
                <h3>{t('Report Account')} — {recipient?.name}</h3>
              </div>
              <button
                type="button"
                className="chat-modal-close"
                onClick={() => setReportModalOpen(false)}
              >
                <LuX size={18} />
              </button>
            </div>
            <form onSubmit={handleConfirmReportUser}>
              <div className="chat-modal-body">
                <label className="chat-modal-field-label">{t('Reason for Reporting')}</label>
                <div className="report-reasons-list">
                  {REPORT_REASONS.map((item) => (
                    <label
                      key={item.id}
                      className={`report-reason-option ${reportReason === item.id ? 'is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="reportReason"
                        value={item.id}
                        checked={reportReason === item.id}
                        onChange={() => setReportReason(item.id)}
                      />
                      <div className="report-reason-details">
                        <strong>{t(item.label)}</strong>
                        <span>{t(item.desc)}</span>
                      </div>
                    </label>
                  ))}
                </div>

                <label className="chat-modal-field-label" style={{ marginTop: '16px' }}>
                  {t('Additional details (optional)...')}
                </label>
                <textarea
                  className="chat-modal-textarea"
                  placeholder={t('Describe what happened or why this account is violating guidelines...')}
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="chat-modal-footer">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setReportModalOpen(false)}
                >
                  {t('Cancel')}
                </button>
                <button type="submit" className="danger-btn" disabled={isSubmittingModal}>
                  {isSubmittingModal ? t('Submitting...') : t('Submit Report')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Popup */}
      {toast.show && (
        <div className={`chat-toast-popup ${toast.type}`}>
          {toast.type === 'error' ? <LuTriangleAlert size={18} /> : <LuCheck size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
