import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Input,
  Select,
  Button,
  Space,
  Avatar,
  Tag,
  Pagination,
  Spin,
  message,
  Empty,
  Badge,
  Drawer,
  Descriptions,
  Timeline,
} from 'antd';
import {
  SearchOutlined,
  ExportOutlined,
  UserOutlined,
  EyeOutlined,
  TeamOutlined,
  CalendarOutlined,
  BriefcaseOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { alumniApi } from '@/services/alumniApi';
import { AlumniProfile, AlumniStatus, Degree, Industry } from '@/types';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const AlumniListPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [alumniList, setAlumniList] = useState<AlumniProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(12);
  const [searchParams, setSearchParams] = useState({
    name: '',
    graduationYear: undefined as number | undefined,
    college: undefined as string | undefined,
    major: '',
    industry: undefined as Industry | undefined,
    currentCity: '',
    currentCompany: '',
    status: undefined as AlumniStatus | undefined,
  });
  const [selectedAlumni, setSelectedAlumni] = useState<AlumniProfile | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [alumniDetail, setAlumniDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const navigate = useNavigate();

  const fetchAlumniList = async () => {
    setLoading(true);
    try {
      const params = {
        ...searchParams,
        current: currentPage,
        size: pageSize,
      };
      const response = await alumniApi.getAlumniList(params);
      const { data } = response;
      if (data.code === 200) {
        setAlumniList(data.data.records);
        setTotal(data.data.total);
      } else {
        message.error(data.message || '获取校友列表失败');
      }
    } catch (error) {
      message.error('获取校友列表失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlumniList();
  }, [currentPage]);

  const handleSearch = () => {
    setCurrentPage(1);
    fetchAlumniList();
  };

  const handleReset = () => {
    setSearchParams({
      name: '',
      graduationYear: undefined,
      college: undefined,
      major: '',
      industry: undefined,
      currentCity: '',
      currentCompany: '',
      status: undefined,
    });
    setCurrentPage(1);
  };

  const handleExport = async () => {
    try {
      const response = await alumniApi.exportAlumni(searchParams);
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `校友通讯录_${dayjs().format('YYYYMMDD')}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      message.success('导出成功');
    } catch (error) {
      message.error('导出失败，请稍后重试');
    }
  };

  const handleViewDetail = async (alumni: AlumniProfile) => {
    setSelectedAlumni(alumni);
    setDrawerVisible(true);
    setDetailLoading(true);
    try {
      const response = await alumniApi.getAlumniDetail(alumni.id);
      const { data } = response;
      if (data.code === 200) {
        setAlumniDetail(data.data);
      } else {
        message.error(data.message || '获取校友详情失败');
      }
    } catch (error) {
      message.error('获取校友详情失败，请稍后重试');
    } finally {
      setDetailLoading(false);
    }
  };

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

  const graduationYears = Array.from({ length: 40 }, (_, i) => new Date().getFullYear() - i);
  const colleges = [
    '计算机学院',
    '电子信息学院',
    '经济管理学院',
    '外国语学院',
    '法学院',
    '艺术学院',
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">校友通讯录</div>
        <div className="page-header-description">搜索和浏览所有校友信息</div>
      </div>

      <div className="search-filter">
        <Row gutter={[16, 16]} className="search-filter-row">
          <Col xs={24} sm={12} md={6}>
            <Search
              placeholder="搜索姓名"
              value={searchParams.name}
              onChange={(e) => setSearchParams({ ...searchParams, name: e.target.value })}
              onSearch={handleSearch}
              prefix={<SearchOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="选择毕业年份"
              style={{ width: '100%' }}
              allowClear
              value={searchParams.graduationYear}
              onChange={(value) => setSearchParams({ ...searchParams, graduationYear: value })}
            >
              {graduationYears.map((year) => (
                <Option key={year} value={year}>
                  {year}届
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="选择学院"
              style={{ width: '100%' }}
              allowClear
              value={searchParams.college}
              onChange={(value) => setSearchParams({ ...searchParams, college: value })}
            >
              {colleges.map((college) => (
                <Option key={college} value={college}>
                  {college}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="选择行业"
              style={{ width: '100%' }}
              allowClear
              value={searchParams.industry}
              onChange={(value) => setSearchParams({ ...searchParams, industry: value })}
            >
              <Option value={Industry.TECHNOLOGY}>科技</Option>
              <Option value={Industry.FINANCE}>金融</Option>
              <Option value={Industry.EDUCATION}>教育</Option>
              <Option value={Industry.MEDICAL}>医疗</Option>
              <Option value={Industry.GOVERNMENT}>政府</Option>
              <Option value={Industry.MANUFACTURING}>制造业</Option>
              <Option value={Industry.MEDIA}>媒体</Option>
              <Option value={Industry.OTHER}>其他</Option>
            </Select>
          </Col>
        </Row>
        <Row gutter={[16, 16]} className="search-filter-row">
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="搜索城市"
              value={searchParams.currentCity}
              onChange={(e) => setSearchParams({ ...searchParams, currentCity: e.target.value })}
              prefix={<UserOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="搜索公司"
              value={searchParams.currentCompany}
              onChange={(e) =>
                setSearchParams({ ...searchParams, currentCompany: e.target.value })
              }
              prefix={<BriefcaseOutlined />}
            />
          </Col>
          <Col xs={24} sm={24} md={12}>
            <Space>
              <Button type="primary" onClick={handleSearch} icon={<SearchOutlined />}>
                搜索
              </Button>
              <Button onClick={handleReset}>重置</Button>
              <Button onClick={handleExport} icon={<ExportOutlined />} type="default">
                导出 Excel
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      <Spin spinning={loading}>
        {alumniList.length > 0 ? (
          <>
            <Row gutter={[16, 16]}>
              {alumniList.map((alumni) => (
                <Col xs={24} sm={12} md={8} lg={6} key={alumni.id}>
                  <Card
                    hoverable
                    className="alumni-card"
                    onClick={() => handleViewDetail(alumni)}
                    actions={[
                      <EyeOutlined key="view" />,
                    ]}
                  >
                    <Card.Meta
                      avatar={
                        <Avatar
                          size={64}
                          src={alumni.avatar}
                          icon={<UserOutlined />}
                          style={{ backgroundColor: '#1890ff' }}
                        />
                      }
                      title={
                        <Space>
                          {alumni.name}
                          {getStatusBadge(alumni.status)}
                        </Space>
                      }
                      description={
                        <div style={{ marginTop: 8 }}>
                          <div style={{ marginBottom: 4 }}>
                            <Tag color="blue">
                              <CalendarOutlined /> {alumni.graduationYear}届
                            </Tag>
                            <Tag>{getDegreeLabel(alumni.degree)}</Tag>
                          </div>
                          <div style={{ color: '#8c8c8c', fontSize: 13, marginBottom: 4 }}>
                            {alumni.college} · {alumni.major}
                          </div>
                          {alumni.currentCompany && (
                            <div style={{ color: '#8c8c8c', fontSize: 13, marginBottom: 4 }}>
                              <BriefcaseOutlined /> {alumni.currentCompany}
                            </div>
                          )}
                          {alumni.currentPosition && (
                            <div style={{ color: '#8c8c8c', fontSize: 13, marginBottom: 4 }}>
                              {alumni.currentPosition}
                            </div>
                          )}
                          {alumni.currentCity && (
                            <div style={{ color: '#8c8c8c', fontSize: 13 }}>
                              <UserOutlined /> {alumni.currentCity}
                            </div>
                          )}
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
          <Empty
            description="暂无校友数据"
            style={{ padding: 60 }}
          />
        )}
      </Spin>

      <Drawer
        title="校友详情"
        width={720}
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
      >
        <Spin spinning={detailLoading}>
          {alumniDetail && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
                <Avatar
                  size={80}
                  src={alumniDetail.profile?.avatar}
                  icon={<UserOutlined />}
                  style={{ backgroundColor: '#1890ff', marginRight: 16 }}
                />
                <div>
                  <h2 style={{ margin: 0, marginBottom: 8 }}>
                    {alumniDetail.profile?.name}
                    <span style={{ marginLeft: 12 }}>
                      {getStatusBadge(alumniDetail.profile?.status)}
                    </span>
                  </h2>
                  <div style={{ color: '#8c8c8c' }}>
                    {alumniDetail.profile?.college} · {alumniDetail.profile?.major} ·{' '}
                    {getDegreeLabel(alumniDetail.profile?.degree)} ·{' '}
                    {alumniDetail.profile?.graduationYear}届
                  </div>
                </div>
              </div>

              <Descriptions title="基本信息" bordered column={2} style={{ marginBottom: 24 }}>
                <Descriptions.Item label="学号">{alumniDetail.profile?.studentId}</Descriptions.Item>
                <Descriptions.Item label="性别">{alumniDetail.profile?.gender}</Descriptions.Item>
                <Descriptions.Item label="出生日期">
                  {alumniDetail.profile?.birthday}
                </Descriptions.Item>
                <Descriptions.Item label="入学年份">
                  {alumniDetail.profile?.enrollmentYear}
                </Descriptions.Item>
                <Descriptions.Item label="当前公司">
                  {alumniDetail.profile?.currentCompany || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="当前职位">
                  {alumniDetail.profile?.currentPosition || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="所在城市">
                  {alumniDetail.profile?.currentCity || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="所属行业">
                  {alumniDetail.profile?.industry
                    ? getIndustryLabel(alumniDetail.profile.industry)
                    : '-'}
                </Descriptions.Item>
              </Descriptions>

              <Descriptions title="联系方式" bordered column={2} style={{ marginBottom: 24 }}>
                <Descriptions.Item label="邮箱">
                  {alumniDetail.canViewContact ? alumniDetail.profile?.email : '******'}
                </Descriptions.Item>
                <Descriptions.Item label="手机号">
                  {alumniDetail.canViewContact ? alumniDetail.profile?.phone : '******'}
                </Descriptions.Item>
                <Descriptions.Item label="微信号">
                  {alumniDetail.canViewContact ? alumniDetail.profile?.wechat || '-' : '******'}
                </Descriptions.Item>
                <Descriptions.Item label="LinkedIn">
                  {alumniDetail.canViewContact
                    ? alumniDetail.profile?.linkedin || '-'
                    : '******'}
                </Descriptions.Item>
              </Descriptions>

              {alumniDetail.educationHistories && alumniDetail.educationHistories.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <h3 className="section-title">
                    <BookOutlined /> 教育经历
                  </h3>
                  <Timeline>
                    {alumniDetail.educationHistories.map((edu: any, index: number) => (
                      <Timeline.Item key={index}>
                        <p style={{ fontWeight: 600, margin: 0 }}>
                          {edu.school} - {edu.college}
                        </p>
                        <p style={{ color: '#8c8c8c', margin: '4px 0' }}>
                          {edu.major} · {getDegreeLabel(edu.degree)}
                        </p>
                        <p style={{ color: '#8c8c8c', margin: '4px 0' }}>
                          {edu.enrollmentYear} - {edu.graduationYear || '至今'}
                        </p>
                        {edu.dissertation && (
                          <p style={{ margin: '4px 0' }}>论文：{edu.dissertation}</p>
                        )}
                      </Timeline.Item>
                    ))}
                  </Timeline>
                </div>
              )}

              {alumniDetail.careerHistories && alumniDetail.careerHistories.length > 0 && (
                <div>
                  <h3 className="section-title">
                    <BriefcaseOutlined /> 工作经历
                  </h3>
                  <Timeline>
                    {alumniDetail.careerHistories.map((career: any, index: number) => (
                      <Timeline.Item key={index}>
                        <p style={{ fontWeight: 600, margin: 0 }}>
                          {career.company} - {career.position}
                        </p>
                        <p style={{ color: '#8c8c8c', margin: '4px 0' }}>
                          {getIndustryLabel(career.industry)}
                        </p>
                        <p style={{ color: '#8c8c8c', margin: '4px 0' }}>
                          {career.startDate} - {career.endDate || '至今'}
                          {career.isCurrent && <Tag color="green">当前工作</Tag>}
                        </p>
                        {career.description && (
                          <p style={{ margin: '4px 0' }}>{career.description}</p>
                        )}
                      </Timeline.Item>
                    ))}
                  </Timeline>
                </div>
              )}
            </div>
          )}
        </Spin>
      </Drawer>
    </div>
  );
};

export default AlumniListPage;
