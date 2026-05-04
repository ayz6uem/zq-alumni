import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  DatePicker,
  InputNumber,
  Row,
  Col,
  Button,
  message,
  Spin,
  Avatar,
  Tag,
  Space,
  Divider,
  Radio,
  Upload,
  Modal,
  List,
  Descriptions,
} from 'antd';
import {
  UserOutlined,
  EditOutlined,
  SaveOutlined,
  BookOutlined,
  BriefcaseOutlined,
  PlusOutlined,
  DeleteOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { alumniApi } from '@/services/alumniApi';
import { Degree, Industry, AlumniStatus } from '@/types';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;
const { confirm } = Modal;

const AlumniProfilePage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchMyProfile = async () => {
    setLoading(true);
    try {
      const response = await alumniApi.getMyProfile();
      const { data } = response;
      if (data.code === 200) {
        setProfile(data.data);
        const formData = {
          ...data.data.profile,
          birthday: data.data.profile?.birthday
            ? dayjs(data.data.profile.birthday)
            : undefined,
        };
        form.setFieldsValue(formData);
      } else {
        message.error(data.message || '获取个人信息失败');
      }
    } catch (error) {
      message.error('获取个人信息失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProfile();
  }, []);

  const handleSubmit = async (values: any) => {
    setSaving(true);
    try {
      const formattedValues = {
        ...values,
        birthday: values.birthday ? values.birthday.format('YYYY-MM-DD') : undefined,
      };
      const response = await alumniApi.updateProfile(formattedValues);
      const { data } = response;
      if (data.code === 200) {
        message.success('信息更新成功');
        fetchMyProfile();
      } else {
        message.error(data.message || '更新失败');
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '更新失败，请稍后重试');
    } finally {
      setSaving(false);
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

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">我的信息</div>
        <div className="page-header-description">查看和编辑您的个人信息</div>
      </div>

      <Spin spinning={loading}>
        {profile && (
          <div>
            <Card style={{ marginBottom: 24 }}>
              <Row gutter={24} align="middle">
                <Col>
                  <Avatar
                    size={100}
                    src={profile.profile?.avatar}
                    icon={<UserOutlined />}
                    style={{ backgroundColor: '#1890ff' }}
                  />
                </Col>
                <Col flex="auto">
                  <h1 style={{ margin: 0, marginBottom: 8, fontSize: 24 }}>
                    {profile.profile?.name}
                    <span style={{ marginLeft: 16 }}>
                      {getStatusBadge(profile.profile?.status)}
                    </span>
                  </h1>
                  <p style={{ color: '#8c8c8c', margin: 0, marginBottom: 8 }}>
                    {profile.profile?.college} · {profile.profile?.major} ·{' '}
                    {getDegreeLabel(profile.profile?.degree)} ·{' '}
                    {profile.profile?.graduationYear}届
                  </p>
                  {profile.profile?.currentCompany && (
                    <p style={{ color: '#8c8c8c', margin: 0 }}>
                      {profile.profile.currentCompany} · {profile.profile.currentPosition}
                    </p>
                  )}
                </Col>
              </Row>
            </Card>

            <Card
              title={
                <Space>
                  <EditOutlined /> 编辑个人信息
                </Space>
              }
              style={{ marginBottom: 24 }}
            >
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{
                  gender: '男',
                }}
              >
                <Divider>基本信息</Divider>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="name"
                      label="姓名"
                      rules={[{ required: true, message: '请输入姓名' }]}
                    >
                      <Input placeholder="请输入姓名" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="gender"
                      label="性别"
                      rules={[{ required: true, message: '请选择性别' }]}
                    >
                      <Radio.Group>
                        <Radio value="男">男</Radio>
                        <Radio value="女">女</Radio>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="studentId"
                      label="学号"
                      rules={[{ required: true, message: '请输入学号' }]}
                    >
                      <Input placeholder="请输入学号" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="birthday"
                      label="出生日期"
                      rules={[{ required: true, message: '请选择出生日期' }]}
                    >
                      <DatePicker style={{ width: '100%' }} placeholder="请选择出生日期" />
                    </Form.Item>
                  </Col>
                </Row>

                <Divider>教育信息</Divider>
                <Row gutter={16}>
                  <Col xs={24} md={8}>
                    <Form.Item
                      name="enrollmentYear"
                      label="入学年份"
                      rules={[{ required: true, message: '请输入入学年份' }]}
                    >
                      <InputNumber
                        style={{ width: '100%' }}
                        min={1980}
                        max={new Date().getFullYear()}
                        placeholder="入学年份"
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item
                      name="graduationYear"
                      label="毕业年份"
                      rules={[{ required: true, message: '请输入毕业年份' }]}
                    >
                      <InputNumber
                        style={{ width: '100%' }}
                        min={1980}
                        max={new Date().getFullYear() + 10}
                        placeholder="毕业年份"
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={8}>
                    <Form.Item
                      name="degree"
                      label="学历"
                      rules={[{ required: true, message: '请选择学历' }]}
                    >
                      <Select placeholder="请选择学历">
                        <Option value={Degree.BACHELOR}>本科</Option>
                        <Option value={Degree.MASTER}>硕士</Option>
                        <Option value={Degree.DOCTORATE}>博士</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="college"
                      label="学院"
                      rules={[{ required: true, message: '请输入学院' }]}
                    >
                      <Select placeholder="请选择学院" allowClear>
                        <Option value="计算机学院">计算机学院</Option>
                        <Option value="电子信息学院">电子信息学院</Option>
                        <Option value="经济管理学院">经济管理学院</Option>
                        <Option value="外国语学院">外国语学院</Option>
                        <Option value="法学院">法学院</Option>
                        <Option value="艺术学院">艺术学院</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="major"
                      label="专业"
                      rules={[{ required: true, message: '请输入专业' }]}
                    >
                      <Input placeholder="请输入专业" />
                    </Form.Item>
                  </Col>
                </Row>

                <Divider>联系方式</Divider>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="email"
                      label="邮箱"
                      rules={[
                        { required: true, message: '请输入邮箱' },
                        { type: 'email', message: '请输入正确的邮箱格式' },
                      ]}
                    >
                      <Input placeholder="请输入邮箱" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item
                      name="phone"
                      label="手机号"
                      rules={[{ required: true, message: '请输入手机号' }]}
                    >
                      <Input placeholder="请输入手机号" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="wechat" label="微信号">
                      <Input placeholder="请输入微信号" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="linkedin" label="LinkedIn">
                      <Input placeholder="请输入LinkedIn链接" />
                    </Form.Item>
                  </Col>
                </Row>

                <Divider>工作信息</Divider>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="currentCompany" label="当前公司">
                      <Input placeholder="请输入当前公司" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="currentPosition" label="当前职位">
                      <Input placeholder="请输入当前职位" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item name="currentCity" label="所在城市">
                      <Input placeholder="请输入所在城市" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="industry" label="所属行业">
                      <Select placeholder="请选择所属行业">
                        <Option value={Industry.TECHNOLOGY}>科技</Option>
                        <Option value={Industry.FINANCE}>金融</Option>
                        <Option value={Industry.EDUCATION}>教育</Option>
                        <Option value={Industry.MEDICAL}>医疗</Option>
                        <Option value={Industry.GOVERNMENT}>政府</Option>
                        <Option value={Industry.MANUFACTURING}>制造业</Option>
                        <Option value={Industry.MEDIA}>媒体</Option>
                        <Option value={Industry.OTHER}>其他</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>

                <Divider>个人简介</Divider>
                <Form.Item name="bio" label="个人简介">
                  <TextArea
                    rows={4}
                    placeholder="请输入个人简介，让更多校友了解你..."
                    showCount
                    maxLength={500}
                  />
                </Form.Item>

                <Form.Item style={{ marginTop: 24, marginBottom: 0 }}>
                  <Button type="primary" htmlType="submit" size="large" loading={saving}>
                    <SaveOutlined /> 保存修改
                  </Button>
                </Form.Item>
              </Form>
            </Card>

            {profile.educationHistories && profile.educationHistories.length > 0 && (
              <Card
                title={
                  <Space>
                    <BookOutlined /> 教育经历
                  </Space>
                }
                style={{ marginBottom: 24 }}
              >
                <List
                  dataSource={profile.educationHistories}
                  renderItem={(item: any) => (
                    <List.Item>
                      <List.Item.Meta
                        title={
                          <Space>
                            <strong>{item.school}</strong>
                            <Tag>{getDegreeLabel(item.degree)}</Tag>
                          </Space>
                        }
                        description={
                          <div>
                            <p style={{ margin: 0, marginBottom: 4 }}>
                              {item.college} · {item.major}
                            </p>
                            <p style={{ margin: 0, color: '#8c8c8c' }}>
                              {item.enrollmentYear} - {item.graduationYear || '至今'}
                              {item.dissertation && ` · 论文：${item.dissertation}`}
                            </p>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>
            )}

            {profile.careerHistories && profile.careerHistories.length > 0 && (
              <Card
                title={
                  <Space>
                    <BriefcaseOutlined /> 工作经历
                  </Space>
                }
              >
                <List
                  dataSource={profile.careerHistories}
                  renderItem={(item: any) => (
                    <List.Item>
                      <List.Item.Meta
                        title={
                          <Space>
                            <strong>{item.company}</strong>
                            <Tag>{item.position}</Tag>
                            {item.isCurrent && <Tag color="green">当前工作</Tag>}
                          </Space>
                        }
                        description={
                          <div>
                            <p style={{ margin: 0, marginBottom: 4 }}>
                              {getIndustryLabel(item.industry)}
                            </p>
                            <p style={{ margin: 0, color: '#8c8c8c' }}>
                              {item.startDate} - {item.endDate || '至今'}
                            </p>
                            {item.description && (
                              <p style={{ margin: '4px 0 0 0' }}>{item.description}</p>
                            )}
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>
            )}
          </div>
        )}
      </Spin>
    </div>
  );
};

export default AlumniProfilePage;
