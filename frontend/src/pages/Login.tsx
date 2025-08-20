import React, { useState } from 'react';
import { Form, Input, Button, Card, Tabs, Typography, Space, Divider } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, TeamOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import type { LoginCredentials, RegisterData, CreateTenantData } from '../types';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  const { login, register, createTenant } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (values: LoginCredentials) => {
    setLoading(true);
    try {
      await login(values);
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values: RegisterData) => {
    setLoading(true);
    try {
      await register(values);
      navigate('/dashboard');
    } catch (error) {
      console.error('Register error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTenant = async (values: any) => {
    setLoading(true);
    try {
      const data: CreateTenantData = {
        tenant: {
          name: values.organizationName,
          subdomain: values.subdomain,
        },
        admin: {
          email: values.email,
          password: values.password,
          firstName: values.firstName,
          lastName: values.lastName,
        },
      };
      await createTenant(data);
      navigate('/dashboard');
    } catch (error) {
      console.error('Create tenant error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Title level={2} className="text-gray-900">
            Welcome to X-Project
          </Title>
          <Text className="text-gray-600">
            Multi-tenant SaaS platform with AI chat capabilities
          </Text>
        </div>

        <Card className="shadow-lg">
          <Tabs activeKey={activeTab} onChange={setActiveTab} centered>
            <TabPane tab="Sign In" key="login">
              <Form
                name="login"
                onFinish={handleLogin}
                layout="vertical"
                size="large"
              >
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: 'Please input your email!' },
                    { type: 'email', message: 'Please enter a valid email!' },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined />}
                    placeholder="Enter your email"
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label="Password"
                  rules={[{ required: true, message: 'Please input your password!' }]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Enter your password"
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full"
                  >
                    Sign In
                  </Button>
                </Form.Item>
              </Form>

              <Divider>or</Divider>
              
              <Button
                type="default"
                className="w-full"
                onClick={() => {
                  // TODO: Implement SAML SSO
                  console.log('SAML SSO not implemented yet');
                }}
              >
                Sign in with SSO
              </Button>
            </TabPane>

            <TabPane tab="Join Organization" key="register">
              <Form
                name="register"
                onFinish={handleRegister}
                layout="vertical"
                size="large"
              >
                <Form.Item
                  name="firstName"
                  label="First Name"
                  rules={[{ required: true, message: 'Please input your first name!' }]}
                >
                  <Input
                    prefix={<UserOutlined />}
                    placeholder="Enter your first name"
                  />
                </Form.Item>

                <Form.Item
                  name="lastName"
                  label="Last Name"
                  rules={[{ required: true, message: 'Please input your last name!' }]}
                >
                  <Input
                    prefix={<UserOutlined />}
                    placeholder="Enter your last name"
                  />
                </Form.Item>

                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: 'Please input your email!' },
                    { type: 'email', message: 'Please enter a valid email!' },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined />}
                    placeholder="Enter your email"
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label="Password"
                  rules={[
                    { required: true, message: 'Please input your password!' },
                    { min: 6, message: 'Password must be at least 6 characters!' },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Enter your password"
                  />
                </Form.Item>

                <Form.Item
                  name="tenantSubdomain"
                  label="Organization Subdomain (Optional)"
                  help="If you have an organization subdomain, enter it here"
                >
                  <Input
                    prefix={<TeamOutlined />}
                    placeholder="organization-name"
                    addonAfter=".x-project.com"
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full"
                  >
                    Join Organization
                  </Button>
                </Form.Item>
              </Form>
            </TabPane>

            <TabPane tab="Create Organization" key="create-tenant">
              <Form
                name="create-tenant"
                onFinish={handleCreateTenant}
                layout="vertical"
                size="large"
              >
                <Form.Item
                  name="organizationName"
                  label="Organization Name"
                  rules={[{ required: true, message: 'Please input organization name!' }]}
                >
                  <Input
                    prefix={<TeamOutlined />}
                    placeholder="Enter organization name"
                  />
                </Form.Item>

                <Form.Item
                  name="subdomain"
                  label="Subdomain"
                  rules={[
                    { required: true, message: 'Please input subdomain!' },
                    { pattern: /^[a-z0-9-]+$/, message: 'Only lowercase letters, numbers, and hyphens allowed!' },
                  ]}
                >
                  <Input
                    placeholder="organization-name"
                    addonAfter=".x-project.com"
                  />
                </Form.Item>

                <Divider>Admin Account</Divider>

                <Space.Compact className="w-full">
                  <Form.Item
                    name="firstName"
                    rules={[{ required: true, message: 'Required!' }]}
                    className="w-1/2"
                  >
                    <Input placeholder="First Name" />
                  </Form.Item>
                  <Form.Item
                    name="lastName"
                    rules={[{ required: true, message: 'Required!' }]}
                    className="w-1/2"
                  >
                    <Input placeholder="Last Name" />
                  </Form.Item>
                </Space.Compact>

                <Form.Item
                  name="email"
                  label="Admin Email"
                  rules={[
                    { required: true, message: 'Please input admin email!' },
                    { type: 'email', message: 'Please enter a valid email!' },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined />}
                    placeholder="admin@company.com"
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label="Admin Password"
                  rules={[
                    { required: true, message: 'Please input admin password!' },
                    { min: 6, message: 'Password must be at least 6 characters!' },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Enter admin password"
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="w-full"
                  >
                    Create Organization
                  </Button>
                </Form.Item>
              </Form>
            </TabPane>
          </Tabs>
        </Card>

        <div className="text-center">
          <Text className="text-gray-500">
            Need help? <Link to="/support" className="text-blue-600 hover:text-blue-500">Contact Support</Link>
          </Text>
        </div>
      </div>
    </div>
  );
};

export default Login;