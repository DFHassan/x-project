import React, { useState } from 'react';
import {
  Layout as AntLayout,
  Menu,
  Avatar,
  Dropdown,
  Typography,

  Button,
  Badge,
} from 'antd';
import {
  MessageOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  TeamOutlined,
  DashboardOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const { Header, Sider, Content } = AntLayout;
const { Title, Text } = Typography;

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, tenant, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
      onClick: () => navigate('/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
      onClick: () => navigate('/settings'),
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: handleLogout,
    },
  ];

  const sidebarMenuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
      onClick: () => navigate('/dashboard'),
    },
    {
      key: '/chat',
      icon: <MessageOutlined />,
      label: 'Chat',
      onClick: () => navigate('/chat'),
    },
    ...(user?.role === 'admin' ? [
      {
        key: '/users',
        icon: <TeamOutlined />,
        label: 'Users',
        onClick: () => navigate('/users'),
      },
      {
        key: '/tenant-settings',
        icon: <SettingOutlined />,
        label: 'Organization',
        onClick: () => navigate('/tenant-settings'),
      },
    ] : []),
  ];

  return (
    <AntLayout className="min-h-screen">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className="bg-white shadow-md"
        width={250}
      >
        <div className="p-4 border-b border-gray-200">
          {!collapsed ? (
            <div>
              <Title level={4} className="mb-1 text-gray-800">
                {tenant?.name || 'X-Project'}
              </Title>
              <Text className="text-gray-500 text-sm">
                {tenant?.subdomain}.x-project.com
              </Text>
            </div>
          ) : (
            <div className="text-center">
              <Avatar size="large" className="bg-blue-500">
                {tenant?.name?.charAt(0) || 'X'}
              </Avatar>
            </div>
          )}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={sidebarMenuItems}
          className="border-none"
        />
      </Sider>

      <AntLayout>
        <Header className="bg-white shadow-sm px-4 flex items-center justify-between">
          <div className="flex items-center">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className="text-gray-600 hover:text-gray-800"
            />
          </div>

          <div className="flex items-center space-x-4">
            <Badge count={0} showZero={false}>
              <Button
                type="text"
                icon={<MessageOutlined />}
                className="text-gray-600 hover:text-gray-800"
              />
            </Badge>

            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              trigger={['click']}
            >
              <div className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded">
                <Avatar
                  size="small"
                  className="bg-blue-500"
                  icon={<UserOutlined />}
                >
                  {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                </Avatar>
                <div className="hidden md:block">
                  <Text className="text-sm font-medium text-gray-800">
                    {user?.firstName} {user?.lastName}
                  </Text>
                  <br />
                  <Text className="text-xs text-gray-500 capitalize">
                    {user?.role}
                  </Text>
                </div>
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="m-6 p-6 bg-white rounded-lg shadow-sm min-h-[calc(100vh-112px)]">
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;