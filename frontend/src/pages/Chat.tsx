import React, { useState, useEffect, useRef } from 'react';
import {
  Card,
  Input,
  Button,

  Avatar,
  Typography,
  Space,
  Spin,
  Empty,
  message,
  Tooltip,
  Popconfirm,
} from 'antd';
import {
  SendOutlined,
  UserOutlined,
  RobotOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import type { Chat as ChatType, ChatMessage } from '../types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const { TextArea } = Input;
const { Text, Title } = Typography;

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [, setChatHistory] = useState<ChatType[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<any>(null);

  useEffect(() => {
    loadChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatHistory = async () => {
    try {
      setHistoryLoading(true);
      const history = await apiService.getChatHistory(50);
      setChatHistory(history);
      
      // Convert history to messages format for display
      const formattedMessages: ChatMessage[] = [];
      history.forEach((chat: ChatType) => {
        formattedMessages.push({
          id: `${chat.id}-user`,
          message: chat.userMessage,
          isUser: true,
          timestamp: chat.createdAt,
        });
        formattedMessages.push({
          id: `${chat.id}-ai`,
          message: chat.aiResponse,
          isUser: false,
          timestamp: chat.createdAt,
          metadata: chat.metadata,
        });
      });
      
      setMessages(formattedMessages.reverse());
    } catch (error) {
      console.error('Error loading chat history:', error);
      message.error('Failed to load chat history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || loading) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setLoading(true);

    // Add user message to UI immediately
    const userMessageObj: ChatMessage = {
      id: `temp-user-${Date.now()}`,
      message: userMessage,
      isUser: true,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessageObj]);

    try {
      // Send message to backend
      const response = await apiService.sendMessage(userMessage, {
        sessionId: `session-${user?.id}-${Date.now()}`,
      });

      // Add AI response to UI
      const aiMessageObj: ChatMessage = {
        id: `ai-${response.id}`,
        message: response.aiResponse,
        isUser: false,
        timestamp: response.createdAt,
        metadata: response.metadata,
      };

      setMessages(prev => [...prev, aiMessageObj]);
      
      // Update chat history
      setChatHistory(prev => [response, ...prev]);
      
    } catch (error: any) {
      console.error('Error sending message:', error);
      const errorMessage = error.response?.data?.message || 'Failed to send message';
      message.error(errorMessage);
      
      // Add error message to UI
      const errorMessageObj: ChatMessage = {
        id: `error-${Date.now()}`,
        message: 'Sorry, I encountered an error processing your message. Please try again.',
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, errorMessageObj]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // const handleDeleteChat = async (chatId: string) => {
  //   try {
  //     await apiService.deleteChat(chatId);
  //     message.success('Chat deleted successfully');
  //     loadChatHistory();
  //   } catch (error) {
  //     console.error('Error deleting chat:', error);
  //     message.error('Failed to delete chat');
  //   }
  // };

  const clearChat = () => {
    setMessages([]);
    setChatHistory([]);
  };

  const renderMessage = (msg: ChatMessage) => (
    <div
      key={msg.id}
      className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className={`flex max-w-[70%] ${
          msg.isUser ? 'flex-row-reverse' : 'flex-row'
        } items-start space-x-2`}
      >
        <Avatar
          size="small"
          className={msg.isUser ? 'bg-blue-500 ml-2' : 'bg-green-500 mr-2'}
          icon={msg.isUser ? <UserOutlined /> : <RobotOutlined />}
        />
        <div
          className={`px-4 py-2 rounded-lg ${
            msg.isUser
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-800 border'
          }`}
        >
          <div className="whitespace-pre-wrap break-words">{msg.message}</div>
          <div
            className={`text-xs mt-1 ${
              msg.isUser ? 'text-blue-100' : 'text-gray-500'
            }`}
          >
            {dayjs(msg.timestamp).fromNow()}
            {msg.metadata?.processingTime && (
              <span className="ml-2">
                ({msg.metadata.processingTime}ms)
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (historyLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Title level={3} className="mb-1">
            AI Chat Assistant
          </Title>
          <Text className="text-gray-600">
            Ask questions and get AI-powered responses
          </Text>
        </div>
        <Space>
          <Tooltip title="Refresh chat history">
            <Button
              icon={<ReloadOutlined />}
              onClick={loadChatHistory}
              loading={historyLoading}
            />
          </Tooltip>
          <Popconfirm
            title="Clear all messages?"
            description="This will clear the current chat session (history will remain saved)."
            onConfirm={clearChat}
            okText="Yes"
            cancelText="No"
          >
            <Button icon={<DeleteOutlined />}>Clear Chat</Button>
          </Popconfirm>
        </Space>
      </div>

      <Card className="flex-1 flex flex-col chat-container">
        <div className="flex-1 overflow-y-auto chat-messages p-4">
          {messages.length === 0 ? (
            <Empty
              description="No messages yet"
              className="flex flex-col items-center justify-center h-full"
            >
              <Text className="text-gray-500 mb-4">
                Start a conversation by typing a message below
              </Text>
            </Empty>
          ) : (
            <div>
              {messages.map(renderMessage)}
              {loading && (
                <div className="flex justify-start mb-4">
                  <div className="flex items-start space-x-2">
                    <Avatar
                      size="small"
                      className="bg-green-500"
                      icon={<RobotOutlined />}
                    />
                    <div className="bg-gray-100 px-4 py-2 rounded-lg border">
                      <Spin size="small" />
                      <Text className="ml-2 text-gray-600">Thinking...</Text>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="border-t p-4">
          <div className="flex space-x-2">
            <TextArea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message here... (Press Enter to send, Shift+Enter for new line)"
              autoSize={{ minRows: 1, maxRows: 4 }}
              disabled={loading}
              className="flex-1"
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSendMessage}
              loading={loading}
              disabled={!inputValue.trim()}
              size="large"
            >
              Send
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Chat;