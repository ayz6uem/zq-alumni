import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Space,
  Image,
  message,
  Spin,
  Empty,
  Pagination,
  Statistic,
  Descriptions,
  Divider,
  Timeline,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  InputNumber,
} from 'antd';
import {
  CalendarOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  UserOutlined,
  EyeOutlined,
  PlusOutlined,
  QrcodeOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { activityApi } from '@/services/activityApi';
import { AlumniActivity, ActivityStatus, ActivityType, RegistrationStatus } from '@/types';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { TextArea } = Input;

const ActivityListPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [activities, setActivities] = useState<AlumniActivity[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | undefined>(undefined);
  const [selectedActivity, setSelectedActivity] = useState<AlumniActivity | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [form] = Form.useForm();

  const navigate = useNavigate();

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const params = {
        current: currentPage,
        size: pageSize,
        status: statusFilter,
      };
      const response = await activityApi.getActivityList(params);
      const { data } = response;
      if (data.code === 200) {
        setActivities(data.data.records);
        setTotal(data.data.total);
      } else {
        message.error(data.message || '获取活动列表失败');
      }
    } catch (error) {
      message.error('获取活动列表失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [currentPage, statusFilter]);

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

  const handleViewDetail = (activity: AlumniActivity) => {
    setSelectedActivity(activity);
    setDetailVisible(true);
  };

  const handleRegister = async (activityId: number) => {
    setRegistering(true);
    try {
      const response = await activityApi.registerActivity(activityId);
      const { data } = response;
      if (data.code === 200) {
        message.success('报名成功');
        fetchActivities();
        setDetailVisible(false);
      } else {
        message.error(data.message || '报名失败');
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '报名失败，请稍后重试');
    } finally {
      setRegistering(false);
    }
  };

  const handleCreateActivity = async (values: any) => {
    try {
      const formattedValues = {
        ...values,
        startTime: values.timeRange[0].format('YYYY-MM-DD HH:mm:ss'),
        endTime: values.timeRange[1].format('YYYY-MM-DD HH:mm:ss'),
      };
      delete formattedValues.timeRange;

      const response = await activityApi.createActivity(formattedValues);
      const { data } = response;
      if (data.code === 200) {
        message.success('活动创建成功');
        setCreateModalVisible(false);
        form.resetFields();
        fetchActivities();
      } else {
        message.error(data.message || '创建活动失败');
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '创建活动失败，请稍后重试');
    }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="page-header-title">活动管理</div>
          <div className="page-header-description">浏览和参与校友活动</div>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalVisible(true)}>
          发布活动
        </Button>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Space>
          <Button
            type={!statusFilter ? 'primary' : 'default'}
            onClick={() => {
              setStatusFilter(undefined);
              setCurrentPage(1);
            }}
          >
            全部
          </Button>
          <Button
            type={statusFilter === ActivityStatus.PUBLISHED ? 'primary' : 'default'}
            onClick={() => {
              setStatusFilter(ActivityStatus.PUBLISHED);
              setCurrentPage(1);
            }}
          >
            已发布
          </Button>
          <Button
            type={statusFilter === ActivityStatus.ONGOING ? 'primary' : 'default'}
            onClick={() => {
              setStatusFilter(ActivityStatus.ONGOING);
              setCurrentPage(1);
            }}
          >
            进行中
          </Button>
          <Button
            type={statusFilter === ActivityStatus.COMPLETED ? 'primary' : 'default'}
            onClick={() => {
              setStatusFilter(ActivityStatus.COMPLETED);
              setCurrentPage(1);
            }}
          >
            已结束
          </Button>
        </Space>
      </div>

      <Spin spinning={loading}>
        {activities.length > 0 ? (
          <>
            <Row gutter={[16, 16]}>
              {activities.map((activity) => (
                <Col xs={24} md={12} key={activity.id}>
                  <Card
                    hoverable
                    className="activity-card"
                    onClick={() => handleViewDetail(activity)}
                    cover={
                      <div
                        style={{
                          height: 160,
                          background: activity.coverImage
                            ? `url(${activity.coverImage}) center/cover`
                            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#fff',
                          fontSize: 24,
                        }}
                      >
                        {!activity.coverImage && <CalendarOutlined />}
                      </div>
                    }
                    actions={[
                      <EyeOutlined key="view" />,
                      activity.status === ActivityStatus.PUBLISHED && (
                        <span key="register">立即报名</span>
                      ),
                    ].filter(Boolean)}
                  >
                    <Card.Meta
                      title={
                        <Space>
                          {activity.title}
                          {getActivityStatusTag(activity.status)}
                        </Space>
                      }
                      description={
                        <div>
                          <Tag style={{ marginBottom: 8 }}>
                            {getActivityTypeLabel(activity.type)}
                          </Tag>
                          <div style={{ marginBottom: 4, color: '#8c8c8c' }}>
                            <EnvironmentOutlined /> {activity.location}
                          </div>
                          <div style={{ marginBottom: 4, color: '#8c8c8c' }}>
                            <CalendarOutlined /> {dayjs(activity.startTime).format('YYYY-MM-DD HH:mm')}
                          </div>
                          <div style={{ color: '#8c8c8c' }}>
                            <TeamOutlined /> {activity.currentParticipants}/{activity.maxParticipants}人
                          </div>
                        </div>
                      }
                    />
                  </Card>
                </Col>
              ))}
            </Row>

            {total > pageSize && (
              <div style={{ marginTop: 24, textAlign: 'center' }}>
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={total}
                  showSizeChanger={false}
                  showTotal={(total) => `共 ${total} 条记录`}
                  onChange={(page) => setCurrentPage(page)}
                />
              </div>
            )}
          </>
        ) : (
          <Empty description="暂无活动数据" style={{ padding: 60 }} />
        )}
      </Spin>

      <Modal
        title="活动详情"
        width={720}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={
          selectedActivity &&
          (selectedActivity.status === ActivityStatus.PUBLISHED ||
            selectedActivity.status === ActivityStatus.ONGOING) && (
            <Space>
              <Button onClick={() => setDetailVisible(false)}>关闭</Button>
              <Button
                type="primary"
                onClick={() => handleRegister(selectedActivity.id)}
                loading={registering}
                disabled={selectedActivity.currentParticipants >= selectedActivity.maxParticipants}
              >
                {selectedActivity.currentParticipants >= selectedActivity.maxParticipants
                  ? '名额已满'
                  : '立即报名'}
              </Button>
            </Space>
          )
        }
      >
        {selectedActivity && (
          <div>
            <div
              style={{
                height: 200,
                background: selectedActivity.coverImage
                  ? `url(${selectedActivity.coverImage}) center/cover`
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 8,
                marginBottom: 24,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 32,
              }}
            >
              {!selectedActivity.coverImage && <CalendarOutlined />}
            </div>

            <h2 style={{ margin: 0, marginBottom: 16 }}>
              {selectedActivity.title}
              <span style={{ marginLeft: 16 }}>
                {getActivityStatusTag(selectedActivity.status)}
              </span>
            </h2>

            <Row gutter={24} style={{ marginBottom: 24 }}>
              <Col span={6}>
                <Statistic
                  title="活动类型"
                  value={getActivityTypeLabel(selectedActivity.type)}
                  prefix={false}
                  valueStyle={{ fontSize: 16 }}
                />
              </Col>
              <Col span={6}>
                <Statistic
                  title="报名人数"
                  value={selectedActivity.currentParticipants}
                  suffix={`/ ${selectedActivity.maxParticipants}`}
                />
              </Col>
              <Col span={6}>
                <Statistic
                  title="剩余名额"
                  value={selectedActivity.maxParticipants - selectedActivity.currentParticipants}
                  valueStyle={{
                    color:
                      selectedActivity.maxParticipants - selectedActivity.currentParticipants > 0
                        ? '#52c41a'
                        : '#ff4d4f',
                  }}
                />
              </Col>
            </Row>

            <Descriptions bordered column={1}>
              <Descriptions.Item label="活动时间">
                {dayjs(selectedActivity.startTime).format('YYYY-MM-DD HH:mm')} -{' '}
                {dayjs(selectedActivity.endTime).format('YYYY-MM-DD HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="活动地点">
                <EnvironmentOutlined /> {selectedActivity.location}
              </Descriptions.Item>
            </Descriptions>

            {selectedActivity.description && (
              <div style={{ marginTop: 24 }}>
                <h4 style={{ marginBottom: 8 }}>活动介绍</h4>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
                  {selectedActivity.description}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title="发布活动"
        width={640}
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateActivity}>
          <Form.Item
            name="title"
            label="活动标题"
            rules={[{ required: true, message: '请输入活动标题' }]}
          >
            <Input placeholder="请输入活动标题" />
          </Form.Item>

          <Form.Item
            name="type"
            label="活动类型"
            rules={[{ required: true, message: '请选择活动类型' }]}
          >
            <Select placeholder="请选择活动类型">
              <Option value={ActivityType.REUNION}>校友会</Option>
              <Option value={ActivityType.NETWORKING}>人脉拓展</Option>
              <Option value={ActivityType.LECTURE}>讲座</Option>
              <Option value={ActivityType.CAREER}>职业发展</Option>
              <Option value={ActivityType.CHARITY}>慈善</Option>
              <Option value={ActivityType.SOCIAL}>社交活动</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="location"
            label="活动地点"
            rules={[{ required: true, message: '请输入活动地点' }]}
          >
            <Input placeholder="请输入活动地点" prefix={<EnvironmentOutlined />} />
          </Form.Item>

          <Form.Item
            name="timeRange"
            label="活动时间"
            rules={[{ required: true, message: '请选择活动时间' }]}
          >
            <RangePicker
              showTime
              style={{ width: '100%' }}
              format="YYYY-MM-DD HH:mm:ss"
            />
          </Form.Item>

          <Form.Item
            name="maxParticipants"
            label="最大参与人数"
            rules={[{ required: true, message: '请输入最大参与人数' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={1}
              placeholder="请输入最大参与人数"
            />
          </Form.Item>

          <Form.Item name="description" label="活动描述">
            <TextArea rows={4} placeholder="请输入活动描述" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button onClick={() => setCreateModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                发布活动
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ActivityListPage;
