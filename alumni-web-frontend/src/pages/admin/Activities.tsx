import React, { useState } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  Modal,
  Descriptions,
  message,
  Input,
  Select,
  Image,
  Statistic,
  Row,
  Col,
  Timeline,
} from 'antd';
import {
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  QrcodeOutlined,
} from '@ant-design/icons';
import { activityApi } from '@/services/activityApi';
import { ActivityStatus, ActivityType, RegistrationStatus } from '@/types';
import dayjs from 'dayjs';

const { Option } = Select;

const AdminActivitiesPage: React.FC = () => {
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [registrationsVisible, setRegistrationsVisible] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | undefined>(undefined);

  const mockActivities = [
    {
      id: 1,
      title: '2024届校友会',
      description: '欢迎2024届校友参加，一起回顾校园时光，展望未来。',
      type: ActivityType.REUNION,
      location: '北京国际会议中心',
      startTime: '2024-10-01 10:00:00',
      endTime: '2024-10-01 16:00:00',
      maxParticipants: 100,
      currentParticipants: 85,
      status: ActivityStatus.PUBLISHED,
      coverImage: null,
      createdAt: '2024-09-15 10:00:00',
    },
    {
      id: 2,
      title: '职业发展讲座',
      description: '邀请行业专家分享职业发展经验，帮助校友规划职业道路。',
      type: ActivityType.LECTURE,
      location: '线上腾讯会议',
      startTime: '2024-10-15 19:00:00',
      endTime: '2024-10-15 21:00:00',
      maxParticipants: 200,
      currentParticipants: 156,
      status: ActivityStatus.PUBLISHED,
      coverImage: null,
      createdAt: '2024-09-20 14:00:00',
    },
    {
      id: 3,
      title: '技术分享会',
      description: 'IT行业校友技术交流，分享最新技术趋势和实践经验。',
      type: ActivityType.NETWORKING,
      location: '上海张江高科技园区',
      startTime: '2024-10-20 14:00:00',
      endTime: '2024-10-20 18:00:00',
      maxParticipants: 50,
      currentParticipants: 50,
      status: ActivityStatus.ONGOING,
      coverImage: null,
      createdAt: '2024-09-25 09:00:00',
    },
  ];

  const mockRegistrations = [
    {
      id: 1,
      alumniName: '张三',
      phone: '13800138001',
      email: 'zhangsan@example.com',
      status: RegistrationStatus.CHECKED_IN,
      registeredAt: '2024-09-16 10:30:00',
    },
    {
      id: 2,
      alumniName: '李四',
      phone: '13800138002',
      email: 'lisi@example.com',
      status: RegistrationStatus.REGISTERED,
      registeredAt: '2024-09-16 11:20:00',
    },
    {
      id: 3,
      alumniName: '王五',
      phone: '13800138003',
      email: 'wangwu@example.com',
      status: RegistrationStatus.CHECKED_IN,
      registeredAt: '2024-09-17 09:15:00',
    },
    {
      id: 4,
      alumniName: '赵六',
      phone: '13800138004',
      email: 'zhaoliu@example.com',
      status: RegistrationStatus.CANCELLED,
      registeredAt: '2024-09-16 15:00:00',
    },
  ];

  const getActivityTypeLabel = (type: ActivityType) => {
    const typeMap: Record<ActivityType, string> = {
      [ActivityType.REUNION]: '校友会',
      [ActivityType.NETWORKING]: '人脉拓展',
      [ActivityType.LECTURE]: '讲座',
      [ActivityType.CAREER]: '职业发展',
      [ActivityType.CHARITY]: '慈善',
      [ActivityType.SOCIAL]: '社交活动',
    };
    return typeMap[type] || type;
  };

  const getActivityStatusTag = (status: ActivityStatus) => {
    switch (status) {
      case ActivityStatus.PUBLISHED:
        return <Tag color="blue">已发布</Tag>;
      case ActivityStatus.ONGOING:
        return <Tag color="green">进行中</Tag>;
      case ActivityStatus.COMPLETED:
        return <Tag color="gray">已结束</Tag>;
      case ActivityStatus.CANCELLED:
        return <Tag color="red">已取消</Tag>;
      case ActivityStatus.DRAFT:
        return <Tag color="orange">草稿</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const getRegistrationStatusTag = (status: RegistrationStatus) => {
    switch (status) {
      case RegistrationStatus.REGISTERED:
        return <Tag color="blue">已报名</Tag>;
      case RegistrationStatus.CHECKED_IN:
        return <Tag color="green">已签到</Tag>;
      case RegistrationStatus.CANCELLED:
        return <Tag color="red">已取消</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const columns = [
    {
      title: '活动名称',
      dataIndex: 'title',
      key: 'title',
      width: 200,
      ellipsis: true,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type: ActivityType) => getActivityTypeLabel(type),
    },
    {
      title: '地点',
      dataIndex: 'location',
      key: 'location',
      width: 150,
      ellipsis: true,
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      key: 'startTime',
      width: 150,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '报名人数',
      key: 'participants',
      width: 120,
      render: (_: any, record: any) => (
        <Space>
          <span style={{ color: record.currentParticipants >= record.maxParticipants ? '#ff4d4f' : '#52c41a' }}>
            {record.currentParticipants}
          </span>
          <span style={{ color: '#8c8c8c' }}>/{record.maxParticipants}</span>
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: ActivityStatus) => getActivityStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 250,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedActivity(record);
              setDetailVisible(true);
            }}
          >
            详情
          </Button>
          <Button
            type="link"
            size="small"
            icon={<TeamOutlined />}
            onClick={() => {
              setSelectedActivity(record);
              setRegistrationsVisible(true);
            }}
          >
            报名
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />}>
            编辑
          </Button>
        </Space>
      ),
    },
  ];

  const registrationColumns = [
    {
      title: '校友姓名',
      dataIndex: 'alumniName',
      key: 'alumniName',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: RegistrationStatus) => getRegistrationStatusTag(status),
    },
    {
      title: '报名时间',
      dataIndex: 'registeredAt',
      key: 'registeredAt',
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          {record.status === RegistrationStatus.REGISTERED && (
            <Button type="link" size="small" icon={<QrcodeOutlined />}>
              签到
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">活动管理</div>
        <div className="page-header-description">管理校友活动的发布、报名和签到</div>
      </div>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
          <Input
            placeholder="搜索活动名称"
            prefix={<SearchOutlined />}
            style={{ width: 250 }}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
          <Select
            placeholder="筛选状态"
            style={{ width: 150 }}
            allowClear
            value={statusFilter}
            onChange={setStatusFilter}
          >
            <Option value={ActivityStatus.DRAFT}>草稿</Option>
            <Option value={ActivityStatus.PUBLISHED}>已发布</Option>
            <Option value={ActivityStatus.ONGOING}>进行中</Option>
            <Option value={ActivityStatus.COMPLETED}>已结束</Option>
            <Option value={ActivityStatus.CANCELLED}>已取消</Option>
          </Select>
          <Button type="primary">搜索</Button>
        </div>

        <Table
          columns={columns}
          dataSource={mockActivities}
          rowKey="id"
          scroll={{ x: 1100 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title="活动详情"
        width={720}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>,
          <Button key="edit" type="primary">
            编辑
          </Button>,
        ]}
      >
        {selectedActivity && (
          <div>
            <Row gutter={24} style={{ marginBottom: 24 }}>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="最大人数"
                    value={selectedActivity.maxParticipants}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="已报名"
                    value={selectedActivity.currentParticipants}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="剩余名额"
                    value={
                      selectedActivity.maxParticipants - selectedActivity.currentParticipants
                    }
                    valueStyle={{
                      color:
                        selectedActivity.maxParticipants - selectedActivity.currentParticipants > 0
                          ? '#1890ff'
                          : '#ff4d4f',
                    }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card bordered={false}>
                  <Statistic
                    title="状态"
                    value={getActivityStatusTag(selectedActivity.status)}
                    prefix={false}
                  />
                </Card>
              </Col>
            </Row>

            <Descriptions bordered column={1}>
              <Descriptions.Item label="活动名称">
                {selectedActivity.title}
              </Descriptions.Item>
              <Descriptions.Item label="活动类型">
                <Tag>{getActivityTypeLabel(selectedActivity.type)}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="活动地点">
                <EnvironmentOutlined /> {selectedActivity.location}
              </Descriptions.Item>
              <Descriptions.Item label="活动时间">
                <CalendarOutlined /> {dayjs(selectedActivity.startTime).format('YYYY-MM-DD HH:mm')} -{' '}
                {dayjs(selectedActivity.endTime).format('YYYY-MM-DD HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="活动描述">
                {selectedActivity.description}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>

      <Modal
        title="报名管理"
        width={800}
        open={registrationsVisible}
        onCancel={() => setRegistrationsVisible(false)}
        footer={[
          <Button key="close" onClick={() => setRegistrationsVisible(false)}>
            关闭
          </Button>,
        ]}
      >
        {selectedActivity && (
          <div>
            <Card
              size="small"
              style={{ marginBottom: 16 }}
            >
              <Row gutter={24}>
                <Col span={8}>
                  <Statistic
                    title="活动名称"
                    value={selectedActivity.title}
                    prefix={false}
                    valueStyle={{ fontSize: 14 }}
                  />
                </Col>
                <Col span={5}>
                  <Statistic
                    title="已报名"
                    value={mockRegistrations.filter((r) => r.status !== RegistrationStatus.CANCELLED).length}
                    valueStyle={{ fontSize: 18, color: '#1890ff' }}
                  />
                </Col>
                <Col span={5}>
                  <Statistic
                    title="已签到"
                    value={mockRegistrations.filter((r) => r.status === RegistrationStatus.CHECKED_IN).length}
                    valueStyle={{ fontSize: 18, color: '#52c41a' }}
                  />
                </Col>
                <Col span={6}>
                  <Button type="primary" icon={<QrcodeOutlined />}>
                    导出签到表
                  </Button>
                </Col>
              </Row>
            </Card>

            <Table
              columns={registrationColumns}
              dataSource={mockRegistrations}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminActivitiesPage;
