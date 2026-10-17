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
} from 'react-icons/lu';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import './Messages.css';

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

  const messagesEndRef = useRef(null);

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
      } catch (err) {
        console.error('Failed to load messages:', err);
      } finally {
        if (!isPolling) setLoadingMessages(false);
      }
    },
    [activeConversation?._id, token]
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

  const handleSelectConversation = (conv) => {
    setActiveConversation(conv);
    setShowMobileChat(true);
    setSearchParams({ conversationId: conv._id });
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
      alert(err.message || t('Failed to send message'));
    } finally {
      setIsSending(false);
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

  return (
    <div className={`messages-page ${showMobileChat ? 'mobile-show-chat' : 'mobile-show-list'}`}>
      {/* Left Column: Conversations List */}
      <aside className="conversations-sidebar">
        <div className="conversations-header">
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
              const isSelected = activeConversation?._id === conv._id;
              const unread = conv.unreadCounts?.[user._id] || 0;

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
                      <strong className="conversation-name">{other.name || t('User')}</strong>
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
                onClick={() => setShowMobileChat(false)}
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
                    {recipient.role?.includes('landlord') ? t('Host / Landlord') : t('Tenant')}
                  </span>
                </div>
              </div>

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
            </div>

            {/* Chat Message Stream */}
            <div className="chat-messages-stream">
              {loadingMessages ? (
                <div className="messages-loading">{t('Loading conversation...')}</div>
              ) : messages.length === 0 ? (
                <div className="messages-empty-stream">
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
                      <div className="message-bubble">
                        <p className="message-text">{msg.text}</p>
                        <div className="message-meta-row">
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
                placeholder={t('Type a message... (Press Enter to send)')}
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
    </div>
  );
}
