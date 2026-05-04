import React from 'react';
import { Layout, Menu, Dropdown, Avatar, Button, theme, Badge } from 'antd';
import {
  TeamOutlined,
  UserOutlined,
  CalendarOutlined,
  HeartOutlined,
  DashboardOutlined,
  LogoutOutlined,
  BellOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user, logout } = useAuthStore();
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const isAdmin = user?.role === 'ADMIN';

  const menuItems = [
    {
      key: '/alumni',
      icon: <TeamOutlined />,
      label: '校友通讯录',
    },
    {
      key: '/profile',
      icon: <UserOutlined />,
      label: '我的信息',
    },
    {
      key: '/activities',
      icon: <CalendarOutlined />,
      label: '活动管理',
    },
    {
      key: '/donation',
      icon: <HeartOutlined />,
      label: '校友捐赠',
      children: [
        { key: '/donation', label: '捐赠项目' },
        { key: '/donation/leaderboard', label: '捐赠排行' },
        { key: '/donation/my', label: '我的捐赠' },
      ],
    },
    ...(isAdmin
      ? [
          {
            key: '/admin',
            icon: <DashboardOutlined />,
            label: '管理后台',
            children: [
              { key: '/admin/dashboard', label: '数据统计' },
              { key: '/admin/review', label: '校友审核' },
              { key: '/admin/activities', label: '活动管理' },
              { key: '/admin/donations', label: '捐赠管理' },
              { key: '/admin/news', label: '新闻管理' },
            ],
          },
        ]
      : []),
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const getSelectedKey = () => {
    const path = location.pathname;
    if (path.startsWith('/admin')) {
      return '/admin';
    }
    if (path.startsWith('/donation')) {
      return '/donation';
    }
    if (path.startsWith('/activities')) {
      return '/activities';
    }
    return path;
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
      onClick: () => navigate('/profile'),
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: logout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible width={240} theme="dark">
        <div
          style={{
            height: 64,
            margin: 16,
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 18,
            fontWeight: 'bold',
          }}
        >
          校友管理系统
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[getSelectedKey()]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: '0 24px', background: colorBgContainer, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 18, fontWeight: 600 }}>
            欢迎回来，{user?.username || '校友'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Badge count={3}>
              <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar icon={<UserOutlined />} />
                <span>{user?.username}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: 8,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
