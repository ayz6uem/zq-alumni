import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Button,
  Form,
  Input,
  Select,
  InputNumber,
  message,
  Modal,
  List,
  Avatar,
  Tag,
  Space,
  Descriptions,
  Tabs,
  Table,
} from 'antd';
import {
  HeartOutlined,
  TrophyOutlined,
  HistoryOutlined,
  CheckOutlined,
  PlusOutlined,
  UserOutlined,
  TeamOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { donationApi } from '@/services/donationApi';
import { DonationPurpose, DonationStatus } from '@/types';

const { Option } = Select;
const { TextArea } = Input;

const DonationPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [myDonations, setMyDonations] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [totalDonations, setTotalDonations] = useState<number>(0);
  const [yearlyDonations, setYearlyDonations] = useState<number>(0);
  const [donorCount, setDonorCount] = useState<number>(0);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [form] = Form.useForm();

  const donationProjects = [
    {
      id: 1,
      name: '校友奖学金',
      description: '资助品学兼优的在校学生，帮助他们完成学业',
      icon: <TrophyOutlined />,
      target: 1000000,
      raised: 650000,
    },
    {
      id: 2,
      name: '教学楼建设',
      description: '支持学校新教学楼的建设，改善教学环境',
      icon: <TeamOutlined />,
      target: 5000000,
      raised: 3200000,
    },
    {
      id: 3,
      name: '科研基金',
      description: '支持学校科研项目，推动学术创新',
      icon: <CalendarOutlined />,
      target: 2000000,
      raised: 1200000,
    },
    {
      id: 4,
      name: '校园设施改善',
      description: '改善校园基础设施，提升师生生活品质',
      icon: <HeartOutlined />,
      target: 800000,
      raised: 450000,
    },
  ];

  const fetchMyDonations = async () => {
    try {
      const response = await donationApi.getMyDonations();
      const { data } = response;
      if (data.code === 200) {
        setMyDonations(data.data);
      }
    } catch (error) {
      console.error('获取我的捐赠记录失败:', error);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await donationApi.getDonationLeaderboard({ limit: 10 });
      const { data } = response;
      if (data.code === 200) {
        setLeaderboard(data.data);
      }
    } catch (error) {
      console.error('获取捐赠排行榜失败:', error);
    }
  };

  useEffect(() => {
    fetchMyDonations();
    fetchLeaderboard();
  }, []);

  const handleCreateDonation = async (values: any) => {
    try {
      const response = await donationApi.createDonation(values);
      const { data } = response;
      if (data.code === 200) {
        message.success('捐赠申请提交成功，请等待管理员确认');
        setCreateModalVisible(false);
        form.resetFields();
        fetchMyDonations();
      } else {
        message.error(data.message || '提交失败');
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '提交失败，请稍后重试');
    }
  };

  const getStatusTag = (status: DonationStatus) => {
    switch (status) {
      case DonationStatus.CONFIRMED:
        return <Tag color="success">已确认</Tag>;
      case DonationStatus.PENDING:
        return <Tag color="warning">待确认</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const getPurposeLabel = (purpose: DonationPurpose) => {
    const purposeMap: Record<DonationPurpose, string> = {
      [DonationPurpose.SCHOLARSHIP]: '奖学金',
      [DonationPurpose.BUILDING]: '教学楼',
      [DonationPurpose.RESEARCH]: '科研基金',
      [DonationPurpose.GENERAL]: '一般捐赠',
    };
    return purposeMap[purpose] || purpose;
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">校友捐赠</div>
        <div className="page-header-description">支持母校发展，共创美好未来</div>
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card bordered={false}>
            <Statistic
              title="累计捐赠金额"
              value={1500000}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false}>
            <Statistic
              title="年度捐赠金额"
              value={800000}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false}>
            <Statistic
              title="捐赠人数"
              value={128}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      <Tabs
        defaultActiveKey="projects"
        items={[
          {
            key: 'projects',
            label: (
              <span>
                <HeartOutlined /> 捐赠项目
              </span>
            ),
            children: (
              <div>
                <Row gutter={[16, 16]}>
                  {donationProjects.map((project) => (
                    <Col xs={24} md={12} key={project.id}>
                      <Card
                        hoverable
                        className="donation-card"
                        actions={[
                          <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={() => {
                              form.setFieldsValue({
                                projectName: project.name,
                                purpose:
                                  project.name === '校友奖学金'
                                    ? DonationPurpose.SCHOLARSHIP
                                    : project.name === '教学楼建设'
                                    ? DonationPurpose.BUILDING
                                    : project.name === '科研基金'
                                    ? DonationPurpose.RESEARCH
                                    : DonationPurpose.GENERAL,
                              });
                              setCreateModalVisible(true);
                            }}
                          >
                            立即捐赠
                          </Button>,
                        ]}
                      >
                        <div style={{ fontSize: 32, color: '#1890ff', marginBottom: 16 }}>
                          {project.icon}
                        </div>
                        <h3 style={{ margin: 0, marginBottom: 8 }}>{project.name}</h3>
                        <p style={{ color: '#8c8c8c', marginBottom: 16 }}>
                          {project.description}
                        </p>
                        <div style={{ marginBottom: 8 }}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              marginBottom: 8,
                              fontSize: 12,
                              color: '#8c8c8c',
                            }}
                          >
                            <span>已筹 ¥{project.raised.toLocaleString()}</span>
                            <span>目标 ¥{project.target.toLocaleString()}</span>
                          </div>
                          <div
                            style={{
                              height: 8,
                              background: '#f0f0f0',
                              borderRadius: 4,
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${(project.raised / project.target) * 100}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, #1890ff 0%, #52c41a 100%)',
                                borderRadius: 4,
                              }}
                            />
                          </div>
                          <div
                            style={{
                              marginTop: 8,
                              textAlign: 'center',
                              fontSize: 14,
                              color: '#1890ff',
                              fontWeight: 500,
                            }}
                          >
                            {((project.raised / project.target) * 100).toFixed(1)}%
                          </div>
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            ),
          },
          {
            key: 'leaderboard',
            label: (
              <span>
                <TrophyOutlined /> 捐赠排行
              </span>
            ),
            children: (
              <Card>
                <List
                  dataSource={leaderboard.length > 0 ? leaderboard : [
                    { alumniName: '张三', amount: 100000, rank: 1 },
                    { alumniName: '李四', amount: 50000, rank: 2 },
                    { alumniName: '王五', amount: 30000, rank: 3 },
                    { alumniName: '赵六', amount: 20000, rank: 4 },
                    { alumniName: '钱七', amount: 15000, rank: 5 },
                  ]}
                  renderItem={(item: any, index: number) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <Avatar
                            size={48}
                            style={{
                              backgroundColor:
                                index === 0
                                  ? '#faad14'
                                  : index === 1
                                  ? '#bfbfbf'
                                  : index === 2
                                  ? '#fa8c16'
                                  : '#1890ff',
                            }}
                          >
                            {index + 1}
                          </Avatar>
                        }
                        title={
                          <Space>
                            <strong>{item.alumniName || item.name || `校友${index + 1}`}</strong>
                            {index < 3 && (
                              <Tag
                                color={
                                  index === 0
                                    ? 'gold'
                                    : index === 1
                                    ? 'silver'
                                    : 'orange'
                                }
                              >
                                {index === 0 ? '冠军' : index === 1 ? '亚军' : '季军'}
                              </Tag>
                            )}
                          </Space>
                        }
                        description={
                          <div style={{ color: '#fa8c16', fontSize: 18, fontWeight: 600 }}>
                            ¥ {((item.amount as number) || 10000).toLocaleString()}
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>
            ),
          },
          {
            key: 'my',
            label: (
              <span>
                <HistoryOutlined /> 我的捐赠
              </span>
            ),
            children: (
              <Card>
                {myDonations.length > 0 ? (
                  <Table
                    dataSource={myDonations}
                    rowKey="id"
                    pagination={false}
                    columns={[
                      {
                        title: '捐赠项目',
                        dataIndex: 'projectName',
                        key: 'projectName',
                      },
                      {
                        title: '捐赠金额',
                        dataIndex: 'amount',
                        key: 'amount',
                        render: (amount: number) => (
                          <span style={{ color: '#fa8c16', fontWeight: 500 }}>
                            ¥ {amount?.toLocaleString() || 0}
                          </span>
                        ),
                      },
                      {
                        title: '用途',
                        dataIndex: 'purpose',
                        key: 'purpose',
                        render: (purpose: DonationPurpose) => getPurposeLabel(purpose),
                      },
                      {
                        title: '状态',
                        dataIndex: 'status',
                        key: 'status',
                        render: (status: DonationStatus) => getStatusTag(status),
                      },
                      {
                        title: '捐赠时间',
                        dataIndex: 'donatedAt',
                        key: 'donatedAt',
                        render: (date: string) =>
                          date ? new Date(date).toLocaleDateString() : '-',
                      },
                    ]}
                  />
                ) : (
                  <List
                    dataSource={[
                      {
                        id: 1,
                        projectName: '校友奖学金',
                        amount: 5000,
                        purpose: DonationPurpose.SCHOLARSHIP,
                        status: DonationStatus.CONFIRMED,
                        donatedAt: '2024-01-15',
                      },
                    ]}
                    renderItem={(item: any) => (
                      <List.Item>
                        <List.Item.Meta
                          title={
                            <Space>
                              <strong>{item.projectName}</strong>
                              {getStatusTag(item.status)}
                            </Space>
                          }
                          description={
                            <div>
                              <p style={{ margin: 0, color: '#8c8c8c' }}>
                                用途：{getPurposeLabel(item.purpose)} · 捐赠时间：{item.donatedAt}
                              </p>
                              <p
                                style={{
                                  margin: '4px 0 0 0',
                                  color: '#fa8c16',
                                  fontSize: 16,
                                  fontWeight: 600,
                                }}
                              >
                                ¥ {item.amount.toLocaleString()}
                              </p>
                            </div>
                          }
                        />
                      </List.Item>
                    )}
                  />
                )}
              </Card>
            ),
          },
        ]}
      />

      <Modal
        title="发起捐赠"
        width={500}
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateDonation}>
          <Form.Item
            name="projectName"
            label="捐赠项目"
            rules={[{ required: true, message: '请选择捐赠项目' }]}
          >
            <Select placeholder="请选择捐赠项目">
              {donationProjects.map((project) => (
                <Option key={project.id} value={project.name}>
                  {project.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="amount"
            label="捐赠金额"
            rules={[{ required: true, message: '请输入捐赠金额' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={1}
              placeholder="请输入捐赠金额"
              prefix="¥"
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as any}
            />
          </Form.Item>

          <Form.Item
            name="purpose"
            label="捐赠用途"
            rules={[{ required: true, message: '请选择捐赠用途' }]}
          >
            <Select placeholder="请选择捐赠用途">
              <Option value={DonationPurpose.SCHOLARSHIP}>奖学金</Option>
              <Option value={DonationPurpose.BUILDING}>教学楼</Option>
              <Option value={DonationPurpose.RESEARCH}>科研基金</Option>
              <Option value={DonationPurpose.GENERAL}>一般捐赠</Option>
            </Select>
          </Form.Item>

          <Form.Item name="paymentMethod" label="支付方式">
            <Select placeholder="请选择支付方式">
              <Option value="支付宝">支付宝</Option>
              <Option value="微信支付">微信支付</Option>
              <Option value="银行转账">银行转账</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button onClick={() => setCreateModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                确认捐赠
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DonationPage;
