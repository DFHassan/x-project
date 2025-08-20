import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Typography,
  Space,
  Button,
  List,
  Avatar,
  Tag,
  Spin,
} from 'antd';
import {
  MessageOutlined,
  UserOutlined,
  TeamOutlined,
  RobotOutlined,
  PlusOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import type { Chat } from '../types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const [chatStats, setChatStats] = useState<any>(null);
  const [userStats, setUserStats] = useState<any>(null);
  const [recentChats, setRecentChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, tenant } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load chat stats
      const chatStatsData = await apiService.getChatStats();
      setChatStats(chatStatsData);

      // Load user stats (only for admins)
      if (user?.role === 'admin') {
        const userStatsData = await apiService.getUserStats();
        setUserStats(userStatsData);
      }

      // Load recent chats
      const recentChatsData = await apiService.getChatHistory(5);
      setRecentChats(recentChatsData);
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <Title level={2} className="mb-2">
          Welcome back, {user?.firstName}! 👋
        </Title>
        <Text className="text-gray-600 text-lg">
          Here's what's happening in {tenant?.name} today.
        </Text>
      </div>

      {/* Quick Actions */}
      <Card title="Quick Actions" className="mb-6">
        <Space size="middle" wrap>
          <Button
            type="primary"
            icon={<MessageOutlined />}
            size="large"
            onClick={() => navigate('/chat')}
          >
            Start New Chat
          </Button>
          {user?.role === 'admin' && (
            <>
              <Button
                icon={<UserOutlined />}
                size="large"
                onClick={() => navigate('/users')}
              >
                Manage Users
              </Button>
              <Button
                icon={<TeamOutlined />}
                size="large"
                onClick={() => navigate('/tenant-settings')}
              >
                Organization Settings
              </Button>
            </>
          )}
        </Space>
      </Card>

      {/* Statistics */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Chats"
              value={chatStats?.totalChats || 0}
              prefix={<MessageOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Chats Today"
              value={chatStats?.chatsToday || 0}
              prefix={<RobotOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Avg Response Time"
              value={chatStats?.avgProcessingTime || 0}
              suffix="ms"
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        {user?.role === 'admin' && (
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Users"
                value={userStats?.totalUsers || 0}
                prefix={<TeamOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        )}
      </Row>

      {/* Recent Activity */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title="Recent Chats"
            extra={
              <Button
                type="link"
                onClick={() => navigate('/chat')}
              >
                View All
              </Button>
            }
          >
            {recentChats.length === 0 ? (
              <div className="text-center py-8">
                <RobotOutlined className="text-4xl text-gray-400 mb-4" />
                <Text className="text-gray-500">No chats yet</Text>
                <br />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  className="mt-4"
                  onClick={() => navigate('/chat')}
                >
                  Start Your First Chat
                </Button>
              </div>
            ) : (
              <List
                itemLayout="horizontal"
                dataSource={recentChats}
                renderItem={(chat) => (
                  <List.Item
                    actions={[
                      <Text key="time" className="text-gray-500">
                        {dayjs(chat.createdAt).fromNow()}
                      </Text>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={
                        <Avatar
                          icon={<MessageOutlined />}
                          className="bg-blue-500"
                        />
                      }
                      title={
                        <Text className="text-sm">
                          {chat.userMessage.length > 60
                            ? `${chat.userMessage.substring(0, 60)}...`
                            : chat.userMessage}
                        </Text>
                      }
                      description={
                        <Text className="text-xs text-gray-500">
                          {chat.aiResponse.length > 100
                            ? `${chat.aiResponse.substring(0, 100)}...`
                            : chat.aiResponse}
                        </Text>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Organization Info">
            <Space direction="vertical" className="w-full">
              <div>
                <Text strong>Organization:</Text>
                <br />
                <Text>{tenant?.name}</Text>
              </div>
              <div>
                <Text strong>Subdomain:</Text>
                <br />
                <Text code>{tenant?.subdomain}.x-project.com</Text>
              </div>
              <div>
                <Text strong>Your Role:</Text>
                <br />
                <Tag color={user?.role === 'admin' ? 'red' : 'blue'}>
                  {user?.role?.toUpperCase()}
                </Tag>
              </div>
              <div>
                <Text strong>Member Since:</Text>
                <br />
                <Text>{dayjs(user?.createdAt).format('MMMM D, YYYY')}</Text>
              </div>
              {user?.role === 'admin' && userStats && (
                <div>
                  <Text strong>Team Size:</Text>
                  <br />
                  <Text>
                    {userStats.totalUsers} users ({userStats.adminUsers} admins, {userStats.memberUsers} members)
                  </Text>
                </div>
              )}
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;