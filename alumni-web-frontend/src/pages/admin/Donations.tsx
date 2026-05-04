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
  Statistic,
  Row,
  Col,
  Timeline,
} from 'antd';
import {
  EyeOutlined,
  CheckOutlined,
  FileTextOutlined,
  SearchOutlined,
  HeartOutlined,
} from '@ant-design/icons';
import { donationApi } from '@/services/donationApi';
import { DonationStatus, DonationPurpose } from '@/types';
import dayjs from 'dayjs';

const { Option } = Select;

const AdminDonationsPage: React.FC = () => {
  const [selectedDonation, setSelectedDonation] = useState<any>(null);
  const [certificateVisible, setCertificateVisible] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<DonationStatus | undefined>(undefined);

  const mockDonations = [
    {
      id: 1,
      alumniName: '张三',
      phone: '13800138001',
      email: 'zhangsan@example.com',
      projectName: '校友奖学金',
      amount: 10000,
      purpose: DonationPurpose.SCHOLARSHIP,
      paymentMethod: '支付宝',
      status: DonationStatus.PENDING,
      donatedAt: null,
      createdAt: '2024-10-05 10:30:00',
      hasCertificate: false,
    },
    {
      id: 2,
      alumniName: '李四',
      phone: '13800138002',
      email: 'lisi@example.com',
      projectName: '教学楼建设',
      amount: 50000,
      purpose: DonationPurpose.BUILDING,
      paymentMethod: '银行转账',
      status: DonationStatus.CONFIRMED,
      donatedAt: '2024-10-04 18:00:00',
      createdAt: '2024-10-03 14:20:00',
      hasCertificate: true,
      certificate: {
        certificateNo: 'DC202410040001',
        projectName: '教学楼建设',
        amount: 50000,
        issuedAt: '2024-10-04 18:00:00',
      },
    },
    {
      id: 3,
      alumniName: '王五',
      phone: '13800138003',
      email: 'wangwu@example.com',
      projectName: '科研基金',
      amount: 5000,
      purpose: DonationPurpose.RESEARCH,
      paymentMethod: '微信支付',
      status: DonationStatus.PENDING,
      donatedAt: null,
      createdAt: '2024-10-05 09:15:00',
      hasCertificate: false,
    },
    {
      id: 4,
      alumniName: '赵六',
      phone: '13800138004',
      email: 'zhaoliu@example.com',
      projectName: '校园设施改善',
      amount: 20000,
      purpose: DonationPurpose.GENERAL,
      paymentMethod: '支付宝',
      status: DonationStatus.CONFIRMED,
      donatedAt: '2024-10-02 16:30:00',
      createdAt: '2024-10-02 10:00:00',
      hasCertificate: true,
      certificate: {
        certificateNo: 'DC202410020002',
        projectName: '校园设施改善',
        amount: 20000,
        issuedAt: '2024-10-02 16:30:00',
      },
    },
  ];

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

  const columns = [
    {
      title: '校友姓名',
      dataIndex: 'alumniName',
      key: 'alumniName',
      width: 100,
    },
    {
      title: '捐赠项目',
      dataIndex: 'projectName',
      key: 'projectName',
      width: 150,
    },
    {
      title: '捐赠金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount: number) => (
        <span style={{ color: '#fa8c16', fontWeight: 600 }}>
          ¥ {amount?.toLocaleString() || 0}
        </span>
      ),
    },
    {
      title: '用途',
      dataIndex: 'purpose',
      key: 'purpose',
      width: 100,
      render: (purpose: DonationPurpose) => getPurposeLabel(purpose),
    },
    {
      title: '支付方式',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: DonationStatus) => getStatusTag(status),
    },
    {
      title: '提交时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '确认时间',
      dataIndex: 'donatedAt',
      key: 'donatedAt',
      width: 150,
      render: (time: string) => (time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '-'),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <Space>
          {record.status === DonationStatus.PENDING && (
            <Button
              type="link"
              size="small"
              icon={<CheckOutlined />}
              onClick={() => handleConfirmDonation(record)}
            >
              确认
            </Button>
          )}
          {record.hasCertificate && (
            <Button
              type="link"
              size="small"
              icon={<FileTextOutlined />}
              onClick={() => {
                setSelectedDonation(record);
                setCertificateVisible(true);
              }}
            >
              证书
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const handleConfirmDonation = async (record: any) => {
    Modal.confirm({
      title: '确认捐赠',
      content: `确认校友「${record.alumniName}」的捐赠申请？\n\n捐赠项目：${record.projectName}\n捐赠金额：¥ ${record.amount.toLocaleString()}`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        setConfirming(true);
        try {
          message.success('捐赠确认成功，证书已生成');
        } catch (error) {
          message.error('确认失败，请稍后重试');
        } finally {
          setConfirming(false);
        }
      },
    });
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">捐赠管理</div>
        <div className="page-description">管理校友捐赠的确认和证书生成</div>
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card bordered={false}>
            <Statistic
              title="累计捐赠总额"
              value={1580000}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#fa8c16' }}
              prefix={<HeartOutlined style={{ marginRight: 8 }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false}>
            <Statistic
              title="待确认捐赠"
              value={mockDonations.filter((d) => d.status === DonationStatus.PENDING).length}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false}>
            <Statistic
              title="已确认捐赠"
              value={mockDonations.filter((d) => d.status === DonationStatus.CONFIRMED).length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
          <Input
            placeholder="搜索校友姓名"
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
            <Option value={DonationStatus.PENDING}>待确认</Option>
            <Option value={DonationStatus.CONFIRMED}>已确认</Option>
          </Select>
          <Button type="primary">搜索</Button>
        </div>

        <Table
          columns={columns}
          dataSource={mockDonations}
          rowKey="id"
          scroll={{ x: 1300 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title="捐赠证书"
        width={600}
        open={certificateVisible}
        onCancel={() => setCertificateVisible(false)}
        footer={[
          <Button key="close" onClick={() => setCertificateVisible(false)}>
            关闭
          </Button>,
          <Button key="download" type="primary">
            下载证书
          </Button>,
        ]}
      >
        {selectedDonation?.certificate && (
          <div>
            <Card
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#fff',
                textAlign: 'center',
                padding: '40px 24px',
              }}
            >
              <h1 style={{ color: '#fff', fontSize: 28, margin: 0, marginBottom: 8 }}>
                捐赠证书
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, marginBottom: 24 }}>
                Donation Certificate
              </p>

              <div style={{ marginBottom: 24 }}>
                <p style={{ fontSize: 16, margin: 0, marginBottom: 8 }}>
                  证书编号：<strong>{selectedDonation.certificate.certificateNo}</strong>
                </p>
              </div>

              <p style={{ fontSize: 18, margin: 0, marginBottom: 16 }}>
                感谢 <strong>{selectedDonation.alumniName}</strong> 为
              </p>
              <p style={{ fontSize: 24, fontWeight: 700, margin: 0, marginBottom: 16 }}>
                「{selectedDonation.certificate.projectName}」
              </p>
              <p style={{ fontSize: 18, margin: 0, marginBottom: 24 }}>
                捐赠{' '}
                <strong style={{ fontSize: 32, color: '#faad14' }}>
                  ¥ {selectedDonation.certificate.amount?.toLocaleString()}
                </strong>
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0 24px',
                }}
              >
                <div>
                  <p style={{ margin: 0, marginBottom: 4, color: 'rgba(255,255,255,0.8)' }}>
                    颁发机构
                  </p>
                  <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>校友基金会</p>
                </div>
                <div>
                  <p style={{ margin: 0, marginBottom: 4, color: 'rgba(255,255,255,0.8)' }}>
                    颁发日期
                  </p>
                  <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>
                    {dayjs(selectedDonation.certificate.issuedAt).format('YYYY年MM月DD日')}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminDonationsPage;
