import React, { useState, useEffect } from 'react';
import {
  Table,
  Tag,
  Button,
  Space,
  Modal,
  Descriptions,
  Timeline,
  message,
  Spin,
  Card,
  Input,
  Select,
  Radio,
} from 'antd';
import {
  EyeOutlined,
  CheckOutlined,
  CloseOutlined,
  SearchOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { alumniApi } from '@/services/alumniApi';
import { AlumniProfile, AlumniStatus, Degree, Industry } from '@/types';
import dayjs from 'dayjs';

const { Option } = Select;

const AdminReviewPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [alumniList, setAlumniList] = useState<any[]>([]);
  const [selectedAlumni, setSelectedAlumni] = useState<any>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [reviewVisible, setReviewVisible] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<AlumniStatus>(AlumniStatus.VERIFIED);
  const [reviewRemark, setReviewRemark] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState<AlumniStatus | undefined>(
    AlumniStatus.PENDING_REVIEW
  );
  const [searchKeyword, setSearchKeyword] = useState('');

  const mockData = [
    {
      id: 1,
      name: '陈六',
      gender: '男',
      studentId: '2010003',
      college: '计算机学院',
      major: '软件工程',
      degree: Degree.BACHELOR,
      enrollmentYear: 2010,
      graduationYear: 2014,
      email: 'chenliu@example.com',
      phone: '13800138003',
      currentCompany: '腾讯',
      currentPosition: '技术总监',
      currentCity: '深圳',
      industry: Industry.TECHNOLOGY,
      status: AlumniStatus.PENDING_REVIEW,
      createdAt: '2024-10-01 10:30:00',
      educationHistories: [
        {
          school: '某某大学',
          college: '计算机学院',
          major: '软件工程',
          degree: Degree.BACHELOR,
          enrollmentYear: 2010,
          graduationYear: 2014,
        },
      ],
      careerHistories: [
        {
          company: '腾讯',
          position: '技术总监',
          industry: Industry.TECHNOLOGY,
          startDate: '2018-01-01',
          isCurrent: true,
        },
      ],
    },
    {
      id: 2,
      name: '周七',
      gender: '女',
      studentId: '2012005',
      college: '经济管理学院',
      major: '金融学',
      degree: Degree.MASTER,
      enrollmentYear: 2012,
      graduationYear: 2019,
      email: 'zhouqi@example.com',
      phone: '13800138004',
      currentCompany: '招商银行',
      currentPosition: '高级经理',
      currentCity: '上海',
      industry: Industry.FINANCE,
      status: AlumniStatus.PENDING_REVIEW,
      createdAt: '2024-10-02 14:20:00',
      educationHistories: [
        {
          school: '某某大学',
          college: '经济管理学院',
          major: '金融学',
          degree: Degree.MASTER,
          enrollmentYear: 2016,
          graduationYear: 2019,
        },
      ],
      careerHistories: [
        {
          company: '招商银行',
          position: '高级经理',
          industry: Industry.FINANCE,
          startDate: '2019-07-01',
          isCurrent: true,
        },
      ],
    },
    {
      id: 3,
      name: '吴八',
      gender: '男',
      studentId: '2015008',
      college: '艺术学院',
      major: '视觉传达',
      degree: Degree.BACHELOR,
      enrollmentYear: 2015,
      graduationYear: 2019,
      email: 'wuba@example.com',
      phone: '13800138005',
      currentCompany: '字节跳动',
      currentPosition: 'UI设计师',
      currentCity: '北京',
      industry: Industry.MEDIA,
      status: AlumniStatus.VERIFIED,
      createdAt: '2024-09-15 09:00:00',
      educationHistories: [
        {
          school: '某某大学',
          college: '艺术学院',
          major: '视觉传达',
          degree: Degree.BACHELOR,
          enrollmentYear: 2015,
          graduationYear: 2019,
        },
      ],
      careerHistories: [
        {
          company: '字节跳动',
          position: 'UI设计师',
          industry: Industry.MEDIA,
          startDate: '2020-03-01',
          isCurrent: true,
        },
      ],
    },
  ];

  const getStatusTag = (status: AlumniStatus) => {
    switch (status) {
      case AlumniStatus.VERIFIED:
        return <Tag color="success">已验证</Tag>;
      case AlumniStatus.PENDING_REVIEW:
        return <Tag color="warning">待审核</Tag>;
      case AlumniStatus.INCOMPLETE:
        return <Tag color="error">信息不全</Tag>;
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const getDegreeLabel = (degree: Degree) => {
    const degreeMap: Record<Degree, string> = {
      [Degree.BACHELOR]: '本科',
      [Degree.MASTER]: '硕士',
      [Degree.DOCTORATE]: '博士',
    };
    return degreeMap[degree] || degree;
  };

  const getIndustryLabel = (industry: Industry) => {
    const industryMap: Record<Industry, string> = {
      [Industry.TECHNOLOGY]: '科技',
      [Industry.FINANCE]: '金融',
      [Industry.EDUCATION]: '教育',
      [Industry.MEDICAL]: '医疗',
      [Industry.GOVERNMENT]: '政府',
      [Industry.MANUFACTURING]: '制造业',
      [Industry.MEDIA]: '媒体',
      [Industry.OTHER]: '其他',
    };
    return industryMap[industry] || industry;
  };

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 100,
      render: (name: string) => (
        <Space>
          <UserOutlined />
          {name}
        </Space>
      ),
    },
    {
      title: '学号',
      dataIndex: 'studentId',
      key: 'studentId',
      width: 120,
    },
    {
      title: '学院',
      dataIndex: 'college',
      key: 'college',
      width: 120,
    },
    {
      title: '专业',
      dataIndex: 'major',
      key: 'major',
      width: 100,
    },
    {
      title: '学历',
      dataIndex: 'degree',
      key: 'degree',
      width: 80,
      render: (degree: Degree) => getDegreeLabel(degree),
    },
    {
      title: '毕业年份',
      dataIndex: 'graduationYear',
      key: 'graduationYear',
      width: 100,
    },
    {
      title: '当前公司',
      dataIndex: 'currentCompany',
      key: 'currentCompany',
      width: 120,
      ellipsis: true,
    },
    {
      title: '当前职位',
      dataIndex: 'currentPosition',
      key: 'currentPosition',
      width: 100,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: AlumniStatus) => getStatusTag(status),
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedAlumni(record);
              setDetailVisible(true);
            }}
          >
            详情
          </Button>
          {record.status === AlumniStatus.PENDING_REVIEW && (
            <>
              <Button
                type="link"
                size="small"
                icon={<CheckOutlined />}
                onClick={() => {
                  setSelectedAlumni(record);
                  setReviewStatus(AlumniStatus.VERIFIED);
                  setReviewRemark('');
                  setReviewVisible(true);
                }}
              >
                通过
              </Button>
              <Button
                type="link"
                size="small"
                danger
                icon={<CloseOutlined />}
                onClick={() => {
                  setSelectedAlumni(record);
                  setReviewStatus(AlumniStatus.INCOMPLETE);
                  setReviewRemark('');
                  setReviewVisible(true);
                }}
              >
                驳回
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  const handleReview = async () => {
    if (!selectedAlumni) return;
    setSubmitting(true);
    try {
      const response = await alumniApi.reviewAlumni(
        selectedAlumni.id,
        reviewStatus,
        reviewRemark
      );
      const { data } = response;
      if (data.code === 200) {
        message.success(
          reviewStatus === AlumniStatus.VERIFIED ? '审核通过' : '审核驳回'
        );
        setReviewVisible(false);
      } else {
        message.error(data.message || '审核失败');
      }
    } catch (error) {
      message.error('审核失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">校友审核</div>
        <div className="page-header-description">审核新注册校友的资质信息</div>
      </div>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
          <Input
            placeholder="搜索姓名/学号"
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
            <Option value={AlumniStatus.PENDING_REVIEW}>待审核</Option>
            <Option value={AlumniStatus.VERIFIED}>已验证</Option>
            <Option value={AlumniStatus.INCOMPLETE}>信息不全</Option>
          </Select>
          <Button type="primary">搜索</Button>
        </div>

        <Table
          columns={columns}
          dataSource={mockData.filter((item) =>
            statusFilter ? item.status === statusFilter : true
          )}
          rowKey="id"
          scroll={{ x: 1400 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title="校友详情"
        width={800}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={
          selectedAlumni?.status === AlumniStatus.PENDING_REVIEW && (
            <Space>
              <Button onClick={() => setDetailVisible(false)}>关闭</Button>
              <Button
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => {
                  setReviewStatus(AlumniStatus.VERIFIED);
                  setReviewRemark('');
                  setReviewVisible(true);
                  setDetailVisible(false);
                }}
              >
                通过审核
              </Button>
              <Button
                danger
                icon={<CloseOutlined />}
                onClick={() => {
                  setReviewStatus(AlumniStatus.INCOMPLETE);
                  setReviewRemark('');
                  setReviewVisible(true);
                  setDetailVisible(false);
                }}
              >
                驳回
              </Button>
            </Space>
          )
        }
      >
        {selectedAlumni && (
          <div>
            <Descriptions
              title="基本信息"
              bordered
              column={2}
              style={{ marginBottom: 24 }}
            >
              <Descriptions.Item label="姓名">{selectedAlumni.name}</Descriptions.Item>
              <Descriptions.Item label="性别">{selectedAlumni.gender}</Descriptions.Item>
              <Descriptions.Item label="学号">{selectedAlumni.studentId}</Descriptions.Item>
              <Descriptions.Item label="学历">
                {getDegreeLabel(selectedAlumni.degree)}
              </Descriptions.Item>
              <Descriptions.Item label="学院">{selectedAlumni.college}</Descriptions.Item>
              <Descriptions.Item label="专业">{selectedAlumni.major}</Descriptions.Item>
              <Descriptions.Item label="入学年份">
                {selectedAlumni.enrollmentYear}
              </Descriptions.Item>
              <Descriptions.Item label="毕业年份">
                {selectedAlumni.graduationYear}
              </Descriptions.Item>
            </Descriptions>

            <Descriptions
              title="联系方式"
              bordered
              column={2}
              style={{ marginBottom: 24 }}
            >
              <Descriptions.Item label="邮箱">{selectedAlumni.email}</Descriptions.Item>
              <Descriptions.Item label="手机号">{selectedAlumni.phone}</Descriptions.Item>
            </Descriptions>

            <Descriptions
              title="当前工作"
              bordered
              column={2}
              style={{ marginBottom: 24 }}
            >
              <Descriptions.Item label="公司">
                {selectedAlumni.currentCompany || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="职位">
                {selectedAlumni.currentPosition || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="城市">
                {selectedAlumni.currentCity || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="行业">
                {selectedAlumni.industry
                  ? getIndustryLabel(selectedAlumni.industry)
                  : '-'}
              </Descriptions.Item>
            </Descriptions>

            {selectedAlumni.educationHistories &&
              selectedAlumni.educationHistories.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <h4 style={{ marginBottom: 12 }}>教育经历</h4>
                  <Timeline>
                    {selectedAlumni.educationHistories.map((edu: any, index: number) => (
                      <Timeline.Item key={index}>
                        <p style={{ fontWeight: 600, margin: 0 }}>
                          {edu.school} - {edu.college}
                        </p>
                        <p style={{ color: '#8c8c8c', margin: '4px 0 0 0' }}>
                          {edu.major} · {getDegreeLabel(edu.degree)} · {edu.enrollmentYear} -{' '}
                          {edu.graduationYear}
                        </p>
                      </Timeline.Item>
                    ))}
                  </Timeline>
                </div>
              )}

            {selectedAlumni.careerHistories &&
              selectedAlumni.careerHistories.length > 0 && (
                <div>
                  <h4 style={{ marginBottom: 12 }}>工作经历</h4>
                  <Timeline>
                    {selectedAlumni.careerHistories.map((career: any, index: number) => (
                      <Timeline.Item key={index}>
                        <p style={{ fontWeight: 600, margin: 0 }}>
                          {career.company} - {career.position}
                          {career.isCurrent && (
                            <Tag color="green" style={{ marginLeft: 8 }}>
                              当前工作
                            </Tag>
                          )}
                        </p>
                        <p style={{ color: '#8c8c8c', margin: '4px 0 0 0' }}>
                          {getIndustryLabel(career.industry)} · {career.startDate}
                        </p>
                      </Timeline.Item>
                    ))}
                  </Timeline>
                </div>
              )}
          </div>
        )}
      </Modal>

      <Modal
        title={
          reviewStatus === AlumniStatus.VERIFIED ? '审核通过' : '审核驳回'
        }
        open={reviewVisible}
        onCancel={() => setReviewVisible(false)}
        footer={
          <Space>
            <Button onClick={() => setReviewVisible(false)}>取消</Button>
            <Button
              type={reviewStatus === AlumniStatus.VERIFIED ? 'primary' : 'default'}
              danger={reviewStatus !== AlumniStatus.VERIFIED}
              onClick={handleReview}
              loading={submitting}
            >
              确认
            </Button>
          </Space>
        }
      >
        <p style={{ marginBottom: 16 }}>
          {reviewStatus === AlumniStatus.VERIFIED
            ? `确认通过校友「${selectedAlumni?.name}」的审核申请？`
            : `确认驳回校友「${selectedAlumni?.name}」的审核申请？`}
        </p>
        <div>
          <p style={{ marginBottom: 8 }}>审核备注（可选）：</p>
          <TextArea
            rows={4}
            placeholder={
              reviewStatus === AlumniStatus.VERIFIED
                ? '请输入审核通过的备注...'
                : '请输入驳回原因，以便校友补充信息...'
            }
            value={reviewRemark}
            onChange={(e) => setReviewRemark(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
};

export default AdminReviewPage;
