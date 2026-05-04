import React, { useState, useEffect } from 'react';
import {
  Card,
  Descriptions,
  Avatar,
  Button,
  Space,
  Tag,
  Timeline,
  message,
  Spin,
  Row,
  Col,
  Statistic,
  Divider,
} from 'antd';
import {
  UserOutlined,
  EditOutlined,
  ArrowLeftOutlined,
  BookOutlined,
  BriefcaseOutlined,
  MailOutlined,
  PhoneOutlined,
  WechatOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { alumniApi } from '@/services/alumniApi';
import { AlumniStatus, Degree, Industry } from '@/types';

const AlumniDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [alumniDetail, setAlumniDetail] = useState<any>(null);

  const fetchAlumniDetail = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await alumniApi.getAlumniDetail(parseInt(id));
      const { data } = response;
      if (data.code === 200) {
        setAlumniDetail(data.data);
      } else {
        message.error(data.message || '获取校友详情失败');
      }
    } catch (error) {
      message.error('获取校友详情失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlumniDetail();
  }, [id]);

  const getStatusBadge = (status: AlumniStatus) => {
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

  const getDegreeLabel = (degree: Degree) => {
    const degreeMap: Record<Degree, string> = {
      [Degree.BACHELOR]: '本科',
      [Degree.MASTER]: '硕士',
      [Degree.DOCTORATE]: '博士',
    };
    return degreeMap[degree] || degree;
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/alumni')}
          style={{ marginBottom: 16 }}
        >
          返回列表
        </Button>
      </div>

      <Spin spinning={loading}>
        {alumniDetail && (
          <div>
            <Card style={{ marginBottom: 24 }}>
              <Row gutter={24} align="middle">
                <Col>
                  <Avatar
                    size={120}
                    src={alumniDetail.profile?.avatar}
                    icon={<UserOutlined />}
                    style={{ backgroundColor: '#1890ff' }}
                  />
                </Col>
                <Col flex="auto">
                  <div style={{ marginBottom: 16 }}>
                    <h1 style={{ margin: 0, marginBottom: 8, fontSize: 28 }}>
                      {alumniDetail.profile?.name}
                      <span style={{ marginLeft: 16 }}>
                        {getStatusBadge(alumniDetail.profile?.status)}
                      </span>
                    </h1>
                    <p style={{ color: '#8c8c8c', fontSize: 16, margin: 0 }}>
                      {alumniDetail.profile?.college} · {alumniDetail.profile?.major} ·{' '}
                      {getDegreeLabel(alumniDetail.profile?.degree)} ·{' '}
                      {alumniDetail.profile?.graduationYear}届
                    </p>
                  </div>
                  <Row gutter={32}>
                    <Col>
                      <Statistic
                        title="入学年份"
                        value={alumniDetail.profile?.enrollmentYear}
                        suffix="年"
                      />
                    </Col>
                    <Col>
                      <Statistic
                        title="毕业年份"
                        value={alumniDetail.profile?.graduationYear}
                        suffix="年"
                      />
                    </Col>
                    <Col>
                      <Statistic
                        title="行业"
                        value={
                          alumniDetail.profile?.industry
                            ? getIndustryLabel(alumniDetail.profile.industry)
                            : '-'
                        }
                        prefix={false}
                      />
                    </Col>
                    <Col>
                      <Statistic
                        title="当前城市"
                        value={alumniDetail.profile?.currentCity || '-'}
                        prefix={false}
                      />
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Card>

            <Card title="基本信息" style={{ marginBottom: 24 }}>
              <Descriptions bordered column={2}>
                <Descriptions.Item label="学号">
                  {alumniDetail.profile?.studentId}
                </Descriptions.Item>
                <Descriptions.Item label="性别">
                  {alumniDetail.profile?.gender}
                </Descriptions.Item>
                <Descriptions.Item label="出生日期">
                  {alumniDetail.profile?.birthday || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="学院">
                  {alumniDetail.profile?.college}
                </Descriptions.Item>
                <Descriptions.Item label="专业">
                  {alumniDetail.profile?.major}
                </Descriptions.Item>
                <Descriptions.Item label="学历">
                  {getDegreeLabel(alumniDetail.profile?.degree)}
                </Descriptions.Item>
                <Descriptions.Item label="当前公司">
                  {alumniDetail.profile?.currentCompany || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="当前职位">
                  {alumniDetail.profile?.currentPosition || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="所属行业" span={2}>
                  {alumniDetail.profile?.industry
                    ? getIndustryLabel(alumniDetail.profile.industry)
                    : '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Card title="联系方式" style={{ marginBottom: 24 }}>
              {alumniDetail.canViewContact ? (
                <Descriptions bordered column={2}>
                  <Descriptions.Item label="邮箱">
                    <Space>
                      <MailOutlined />
                      {alumniDetail.profile?.email}
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="手机号">
                    <Space>
                      <PhoneOutlined />
                      {alumniDetail.profile?.phone}
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="微信号">
                    <Space>
                      <WechatOutlined />
                      {alumniDetail.profile?.wechat || '-'}
                    </Space>
                  </Descriptions.Item>
                  <Descriptions.Item label="LinkedIn">
                    {alumniDetail.profile?.linkedin || '-'}
                  </Descriptions.Item>
                </Descriptions>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#8c8c8c' }}>
                  <UserOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                  <p>您的账号尚未通过验证，无法查看该校友的联系方式</p>
                  <p>请等待管理员审核您的校友身份</p>
                </div>
              )}
            </Card>

            {alumniDetail.profile?.bio && (
              <Card title="个人简介" style={{ marginBottom: 24 }}>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>
                  {alumniDetail.profile.bio}
                </p>
              </Card>
            )}

            {alumniDetail.educationHistories && alumniDetail.educationHistories.length > 0 && (
              <Card title="教育经历" style={{ marginBottom: 24 }}>
                <Timeline>
                  {alumniDetail.educationHistories.map((edu: any, index: number) => (
                    <Timeline.Item key={index}>
                      <Card size="small" style={{ marginTop: 8 }}>
                        <h4 style={{ margin: 0, marginBottom: 8 }}>
                          {edu.school} - {edu.college}
                        </h4>
                        <Row gutter={16}>
                          <Col span={8}>
                            <Statistic
                              title="专业"
                              value={edu.major}
                              prefix={false}
                              valueStyle={{ fontSize: 14 }}
                            />
                          </Col>
                          <Col span={8}>
                            <Statistic
                              title="学历"
                              value={getDegreeLabel(edu.degree)}
                              prefix={false}
                              valueStyle={{ fontSize: 14 }}
                            />
                          </Col>
                          <Col span={8}>
                            <Statistic
                              title="时间"
                              value={`${edu.enrollmentYear} - ${edu.graduationYear || '至今'}`}
                              prefix={false}
                              valueStyle={{ fontSize: 14 }}
                            />
                          </Col>
                        </Row>
                        {edu.dissertation && (
                          <p style={{ margin: '8px 0 0 0', color: '#8c8c8c' }}>
                            论文题目：{edu.dissertation}
                          </p>
                        )}
                      </Card>
                    </Timeline.Item>
                  ))}
                </Timeline>
              </Card>
            )}

            {alumniDetail.careerHistories && alumniDetail.careerHistories.length > 0 && (
              <Card title="工作经历">
                <Timeline>
                  {alumniDetail.careerHistories.map((career: any, index: number) => (
                    <Timeline.Item key={index}>
                      <Card size="small" style={{ marginTop: 8 }}>
                        <Row justify="space-between" align="middle">
                          <Col>
                            <h4 style={{ margin: 0, marginBottom: 8 }}>
                              {career.company} - {career.position}
                              {career.isCurrent && (
                                <Tag color="green" style={{ marginLeft: 8 }}>
                                  当前工作
                                </Tag>
                              )}
                            </h4>
                          </Col>
                          <Col>
                            <Tag>{getIndustryLabel(career.industry)}</Tag>
                          </Col>
                        </Row>
                        <p style={{ color: '#8c8c8c', margin: '0 0 8px 0' }}>
                          {career.startDate} - {career.endDate || '至今'}
                        </p>
                        {career.description && (
                          <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                            {career.description}
                          </p>
                        )}
                      </Card>
                    </Timeline.Item>
                  ))}
                </Timeline>
              </Card>
            )}
          </div>
        )}
      </Spin>
    </div>
  );
};

export default AlumniDetailPage;
