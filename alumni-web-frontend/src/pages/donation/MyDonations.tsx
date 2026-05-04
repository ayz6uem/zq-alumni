import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Tag,
  message,
  Spin,
  Empty,
  Button,
  Descriptions,
  Modal,
  Timeline,
} from 'antd';
import {
  HistoryOutlined,
  EyeOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { donationApi } from '@/services/donationApi';
import { DonationPurpose, DonationStatus } from '@/types';
import dayjs from 'dayjs';

const MyDonationsPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [donations, setDonations] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [certificateModalVisible, setCertificateModalVisible] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState<any>(null);

  const mockData = [
    {
      id: 1,
      projectName: '校友奖学金',
      amount: 5000,
      purpose: DonationPurpose.SCHOLARSHIP,
      status: DonationStatus.CONFIRMED,
      donatedAt: '2024-01-15 10:30:00',
      paymentMethod: '支付宝',
      hasCertificate: true,
    },
    {
      id: 2,
      projectName: '教学楼建设',
      amount: 10000,
      purpose: DonationPurpose.BUILDING,
      status: DonationStatus.CONFIRMED,
      donatedAt: '2024-03-20 14:20:00',
      paymentMethod: '微信支付',
      hasCertificate: true,
    },
    {
      id: 3,
      projectName: '科研基金',
      amount: 2000,
      purpose: DonationPurpose.RESEARCH,
      status: DonationStatus.PENDING,
      donatedAt: null,
      paymentMethod: '银行转账',
      hasCertificate: false,
    },
  ];

  const mockCertificates = [
    {
      id: 1,
      certificateNo: 'DC202401150001',
      projectName: '校友奖学金',
      amount: 5000,
      issuedAt: '2024-01-15 16:00:00',
    },
    {
      id: 2,
      certificateNo: 'DC202403200002',
      projectName: '教学楼建设',
      amount: 10000,
      issuedAt: '2024-03-20 18:00:00',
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
      title: '捐赠项目',
      dataIndex: 'projectName',
      key: 'projectName',
      width: 200,
    },
    {
      title: '捐赠金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 150,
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
      width: 120,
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
      title: '捐赠时间',
      dataIndex: 'donatedAt',
      key: 'donatedAt',
      width: 180,
      render: (date: string) => (date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: any) => (
        <div className="table-actions">
          {record.hasCertificate && (
            <Button
              type="link"
              size="small"
              icon={<FileTextOutlined />}
              onClick={() => {
                const cert = mockCertificates.find(
                  (c) => c.projectName === record.projectName
                );
                setSelectedCertificate(cert || record);
                setCertificateModalVisible(true);
              }}
            >
              查看证书
            </Button>
          )}
        </div>
      ),
    },
  ];

  const certificateColumns = [
    {
      title: '证书编号',
      dataIndex: 'certificateNo',
      key: 'certificateNo',
    },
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
        <span style={{ color: '#fa8c16', fontWeight: 600 }}>
          ¥ {amount?.toLocaleString() || 0}
        </span>
      ),
    },
    {
      title: '颁发时间',
      dataIndex: 'issuedAt',
      key: 'issuedAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">我的捐赠记录</div>
        <div className="page-header-description">查看您的历史捐赠记录和捐赠证书</div>
      </div>

      <Card title="捐赠记录" style={{ marginBottom: 24 }}>
        <Table
          columns={columns}
          dataSource={donations.length > 0 ? donations : mockData}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Card title="捐赠证书">
        {certificates.length > 0 || mockCertificates.length > 0 ? (
          <Table
            columns={certificateColumns}
            dataSource={certificates.length > 0 ? certificates : mockCertificates}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: false,
            }}
          />
        ) : (
          <Empty description="暂无捐赠证书" />
        )}
      </Card>

      <Modal
        title="捐赠证书"
        width={600}
        open={certificateModalVisible}
        onCancel={() => setCertificateModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setCertificateModalVisible(false)}>
            关闭
          </Button>,
          <Button key="download" type="primary">
            下载证书
          </Button>,
        ]}
      >
        {selectedCertificate && (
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

              <Divider style={{ borderColor: 'rgba(255,255,255,0.3)', margin: '24px 0' }} />

              <div style={{ marginBottom: 24 }}>
                <p style={{ fontSize: 16, margin: 0, marginBottom: 8 }}>
                  证书编号：<strong>{selectedCertificate.certificateNo}</strong>
                </p>
              </div>

              <p style={{ fontSize: 18, margin: 0, marginBottom: 16 }}>
                感谢 <strong>{'校友'}</strong> 为
              </p>
              <p style={{ fontSize: 24, fontWeight: 700, margin: 0, marginBottom: 16 }}>
                「{selectedCertificate.projectName}」
              </p>
              <p style={{ fontSize: 18, margin: 0, marginBottom: 24 }}>
                捐赠 <strong style={{ fontSize: 32, color: '#faad14' }}>¥ {selectedCertificate.amount?.toLocaleString()}</strong>
              </p>

              <Divider style={{ borderColor: 'rgba(255,255,255,0.3)', margin: '24px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 24px' }}>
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
                    {dayjs(selectedCertificate.issuedAt).format('YYYY年MM月DD日')}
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

export default MyDonationsPage;
