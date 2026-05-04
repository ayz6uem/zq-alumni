import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Button,
  message,
  Spin,
  Modal,
  Form,
  Select,
  Input,
  Space,
  Descriptions,
  Timeline,
  Divider,
} from 'antd';
import {
  DashboardOutlined,
  TeamOutlined,
  CalendarOutlined,
  HeartOutlined,
  FileTextOutlined,
  CheckOutlined,
  CloseOutlined,
  EyeOutlined,
  EditOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { alumniApi } from '@/services/alumniApi';
import { activityApi } from '@/services/activityApi';
import { donationApi } from '@/services/donationApi';
import { statsApi } from '@/services/statsApi';
import { AlumniStatus, ActivityStatus, DonationStatus, RegistrationStatus } from '@/types';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const AdminDashboardPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>({
    totalAlumni: 1256,
    verifiedAlumni: 987,
    pendingReview: 45,
    totalActivities: 68,
    ongoingActivities: 12,
    totalDonations: 1580000,
    totalDonors: 128,
  });

  const recentActivities = [
    { id: 1, title: '2024届校友会', status: ActivityStatus.ONGOING, participants: 85, startTime: '2024-10-01' },
    { id: 2, title: '职业发展讲座', status: ActivityStatus.PUBLISHED, participants: 45, startTime: '2024-10-15' },
    { id: 3, title: '技术分享会', status: ActivityStatus.PUBLISHED, participants: 62, startTime: '2024-10-20' },
  ];

  const recentDonations = [
    { id: 1, alumniName: '张三', projectName: '校友奖学金', amount: 10000, status: DonationStatus.CONFIRMED, time: '2024-10-05 10:30' },
    { id: 2, alumniName: '李四', projectName: '教学楼建设', amount: 50000, status: DonationStatus.CONFIRMED, time: '2024-10-04 14:20' },
    { id: 3, alumniName: '王五', projectName: '科研基金', amount: 5000, status: DonationStatus.PENDING, time: '2024-10-05 09:15' },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">管理仪表盘</div>
        <div className="page-header-description">系统数据概览</div>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false}>
            <Statistic
              title="校友总数"
              value={stats.totalAlumni}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
            <p style={{ marginTop: 8, marginBottom: 0, color: '#8c8c8c', fontSize: 12 }}>
              已验证 {stats.verifiedAlumni} 人，待审核 {stats.pendingReview} 人
            </p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false}>
            <Statistic
              title="活动总数"
              value={stats.totalActivities}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
            <p style={{ marginTop: 8, marginBottom: 0, color: '#8c8c8c', fontSize: 12 }}>
              进行中 {stats.ongoingActivities} 个活动
            </p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false}>
            <Statistic
              title="捐赠总额"
              value={stats.totalDonations}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#fa8c16' }}
            />
            <p style={{ marginTop: 8, marginBottom: 0, color: '#8c8c8c', fontSize: 12 }}>
              来自 {stats.totalDonors} 位校友的捐赠
            </p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card bordered={false}>
            <Statistic
              title="待审核校友"
              value={stats.pendingReview}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
            />
            <p style={{ marginTop: 8, marginBottom: 0, color: '#8c8c8c', fontSize: 12 }}>
              请及时处理
            </p>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card
            title={
              <span>
                <CalendarOutlined /> 最近活动
              </span>
            }
            extra={<Button type="link" size="small">查看全部</Button>}
          >
            <Table
              dataSource={recentActivities}
              rowKey="id"
              pagination={false}
              size="small"
              columns={[
                {
                  title: '活动名称',
                  dataIndex: 'title',
                  key: 'title',
                  ellipsis: true,
                },
                {
                  title: '状态',
                  dataIndex: 'status',
                  key: 'status',
                  width: 80,
                  render: (status: ActivityStatus) => {
                    switch (status) {
                      case ActivityStatus.PUBLISHED:
                        return <Tag color="blue">已发布</Tag>;
                      case ActivityStatus.ONGOING:
                        return <Tag color="green">进行中</Tag>;
                      default:
                        return <Tag>{status}</Tag>;
                    }
                  },
                },
                {
                  title: '报名人数',
                  dataIndex: 'participants',
                  key: 'participants',
                  width: 80,
                },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card
            title={
              <span>
                <HeartOutlined /> 最近捐赠
              </span>
            }
            extra={<Button type="link" size="small">查看全部</Button>}
          >
            <Table
              dataSource={recentDonations}
              rowKey="id"
              pagination={false}
              size="small"
              columns={[
                {
                  title: '校友',
                  dataIndex: 'alumniName',
                  key: 'alumniName',
                  width: 80,
                },
                {
                  title: '项目',
                  dataIndex: 'projectName',
                  key: 'projectName',
                  ellipsis: true,
                },
                {
                  title: '金额',
                  dataIndex: 'amount',
                  key: 'amount',
                  width: 100,
                  render: (amount: number) => (
                    <span style={{ color: '#fa8c16', fontWeight: 500 }}>
                      ¥{amount.toLocaleString()}
                    </span>
                  ),
                },
                {
                  title: '状态',
                  dataIndex: 'status',
                  key: 'status',
                  width: 70,
                  render: (status: DonationStatus) =>
                    status === DonationStatus.CONFIRMED ? (
                      <Tag color="success">已确认</Tag>
                    ) : (
                      <Tag color="warning">待确认</Tag>
                    ),
                },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboardPage;
