import React, { useState } from 'react';
import {
  Form,
  Input,
  Button,
  Card,
  Steps,
  Select,
  DatePicker,
  InputNumber,
  Row,
  Col,
  message,
  Divider,
  Upload,
  Radio,
  Checkbox,
  Space,
} from 'antd';
import {
  UserOutlined,
  LockOutlined,
  TeamOutlined,
  BookOutlined,
  BriefcaseOutlined,
  PhoneOutlined,
  FileTextOutlined,
  PlusOutlined,
  MinusCircleOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { alumniApi } from '@/services/alumniApi';
import { Degree, Industry } from '@/types';
import dayjs from 'dayjs';

const { Step } = Steps;
const { TextArea } = Input;
const { Option } = Select;

const RegisterPage: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const steps = [
    {
      title: '基本信息',
      icon: <UserOutlined />,
    },
    {
      title: '教育经历',
      icon: <BookOutlined />,
    },
    {
      title: '工作经历',
      icon: <BriefcaseOutlined />,
    },
    {
      title: '联系方式',
      icon: <PhoneOutlined />,
    },
    {
      title: '个人简介',
      icon: <FileTextOutlined />,
    },
  ];

  const next = () => {
    form
      .validateFields()
      .then(() => {
        setCurrent(current + 1);
      })
      .catch((errorInfo: any) => {
        console.log('表单验证失败:', errorInfo);
      });
  };

  const prev = () => {
    setCurrent(current - 1);
  };

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const formattedValues = {
        ...values,
        birthday: values.birthday ? values.birthday.format('YYYY-MM-DD') : undefined,
        educationHistories: values.educationHistories?.map((edu: any) => ({
          ...edu,
          startDate: edu.startDate ? edu.startDate.format('YYYY-MM-DD') : undefined,
          endDate: edu.endDate ? edu.endDate.format('YYYY-MM-DD') : undefined,
        })),
        careerHistories: values.careerHistories?.map((career: any) => ({
          ...career,
          startDate: career.startDate ? career.startDate.format('YYYY-MM-DD') : undefined,
          endDate: career.endDate ? career.endDate.format('YYYY-MM-DD') : undefined,
        })),
      };

      const response = await alumniApi.register(formattedValues);
      const { data } = response;
      if (data.code === 200) {
        message.success('注册成功，请等待管理员审核');
        setTimeout(() => {
          navigate('/login');
        }, 1500);
      } else {
        message.error(data.message || '注册失败');
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (current) {
      case 0:
        return (
          <div className="form-section">
            <h3 className="form-section-title">基本信息</h3>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="username"
                  label="用户名"
                  rules={[{ required: true, message: '请输入用户名' }]}
                >
                  <Input placeholder="请输入用户名" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="password"
                  label="密码"
                  rules={[{ required: true, message: '请输入密码' }]}
                >
                  <Input.Password placeholder="请输入密码" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="name"
                  label="姓名"
                  rules={[{ required: true, message: '请输入姓名' }]}
                >
                  <Input placeholder="请输入姓名" />
                </Form.Item>
              </Col>
              <Col span={12}>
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
              <Col span={12}>
                <Form.Item
                  name="studentId"
                  label="学号"
                  rules={[{ required: true, message: '请输入学号' }]}
                >
                  <Input placeholder="请输入学号" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="birthday"
                  label="出生日期"
                  rules={[{ required: true, message: '请选择出生日期' }]}
                >
                  <DatePicker style={{ width: '100%' }} placeholder="请选择出生日期" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={8}>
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
              <Col span={8}>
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
              <Col span={8}>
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
              <Col span={12}>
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
              <Col span={12}>
                <Form.Item
                  name="major"
                  label="专业"
                  rules={[{ required: true, message: '请输入专业' }]}
                >
                  <Input placeholder="请输入专业" />
                </Form.Item>
              </Col>
            </Row>
          </div>
        );

      case 1:
        return (
          <div className="form-section">
            <h3 className="form-section-title">教育经历（可添加多段）</h3>
            <Form.List name="educationHistories">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <div key={key} className="dynamic-form-item">
                      <Space style={{ marginBottom: 16, display: 'flex' }}>
                        <h4 style={{ margin: 0 }}>教育经历 #{name + 1}</h4>
                        {fields.length > 1 && (
                          <MinusCircleOutlined
                            onClick={() => remove(name)}
                            style={{ color: '#ff4d4f', cursor: 'pointer' }}
                          />
                        )}
                      </Space>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            {...restField}
                            name={[name, 'school']}
                            label="学校"
                            rules={[{ required: true, message: '请输入学校' }]}
                          >
                            <Input placeholder="请输入学校" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            {...restField}
                            name={[name, 'college']}
                            label="学院"
                            rules={[{ required: true, message: '请输入学院' }]}
                          >
                            <Input placeholder="请输入学院" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'major']}
                            label="专业"
                            rules={[{ required: true, message: '请输入专业' }]}
                          >
                            <Input placeholder="请输入专业" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'degree']}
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
                        <Col span={4}>
                          <Form.Item
                            {...restField}
                            name={[name, 'enrollmentYear']}
                            label="入学年份"
                          >
                            <InputNumber
                              style={{ width: '100%' }}
                              min={1980}
                              max={new Date().getFullYear()}
                              placeholder="入学年"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={4}>
                          <Form.Item
                            {...restField}
                            name={[name, 'graduationYear']}
                            label="毕业年份"
                          >
                            <InputNumber
                              style={{ width: '100%' }}
                              min={1980}
                              max={new Date().getFullYear() + 10}
                              placeholder="毕业年"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Form.Item
                        {...restField}
                        name={[name, 'dissertation']}
                        label="论文题目（可选）"
                      >
                        <Input placeholder="请输入论文题目" />
                      </Form.Item>
                    </div>
                  ))}
                  <Form.Item>
                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                      添加教育经历
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </div>
        );

      case 2:
        return (
          <div className="form-section">
            <h3 className="form-section-title">工作经历（可添加多段）</h3>
            <Form.List name="careerHistories">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <div key={key} className="dynamic-form-item">
                      <Space style={{ marginBottom: 16, display: 'flex' }}>
                        <h4 style={{ margin: 0 }}>工作经历 #{name + 1}</h4>
                        {fields.length > 1 && (
                          <MinusCircleOutlined
                            onClick={() => remove(name)}
                            style={{ color: '#ff4d4f', cursor: 'pointer' }}
                          />
                        )}
                      </Space>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            {...restField}
                            name={[name, 'company']}
                            label="公司"
                            rules={[{ required: true, message: '请输入公司' }]}
                          >
                            <Input placeholder="请输入公司" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            {...restField}
                            name={[name, 'position']}
                            label="职位"
                            rules={[{ required: true, message: '请输入职位' }]}
                          >
                            <Input placeholder="请输入职位" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'industry']}
                            label="行业"
                            rules={[{ required: true, message: '请选择行业' }]}
                          >
                            <Select placeholder="请选择行业">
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
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'startDate']}
                            label="开始日期"
                            rules={[{ required: true, message: '请选择开始日期' }]}
                          >
                            <DatePicker style={{ width: '100%' }} picker="month" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            {...restField}
                            name={[name, 'endDate']}
                            label="结束日期"
                          >
                            <DatePicker style={{ width: '100%' }} picker="month" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Form.Item
                        {...restField}
                        name={[name, 'isCurrent']}
                        valuePropName="checked"
                      >
                        <Checkbox>这是我当前的工作</Checkbox>
                      </Form.Item>
                      <Form.Item
                        {...restField}
                        name={[name, 'description']}
                        label="工作描述（可选）"
                      >
                        <TextArea rows={3} placeholder="请输入工作描述" />
                      </Form.Item>
                    </div>
                  ))}
                  <Form.Item>
                    <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                      添加工作经历
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </div>
        );

      case 3:
        return (
          <div className="form-section">
            <h3 className="form-section-title">联系方式</h3>
            <Row gutter={16}>
              <Col span={12}>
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
              <Col span={12}>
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
              <Col span={12}>
                <Form.Item name="wechat" label="微信号">
                  <Input placeholder="请输入微信号" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="linkedin" label="LinkedIn">
                  <Input placeholder="请输入LinkedIn链接" />
                </Form.Item>
              </Col>
            </Row>
            <Divider />
            <h3 className="form-section-title">当前工作信息</h3>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="currentCompany" label="当前公司">
                  <Input placeholder="请输入当前公司" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="currentPosition" label="当前职位">
                  <Input placeholder="请输入当前职位" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="currentCity" label="所在城市">
                  <Input placeholder="请输入所在城市" />
                </Form.Item>
              </Col>
              <Col span={12}>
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
          </div>
        );

      case 4:
        return (
          <div className="form-section">
            <h3 className="form-section-title">个人简介</h3>
            <Form.Item name="avatar" label="头像">
              <Upload
                listType="picture-circle"
                maxCount={1}
                beforeUpload={() => false}
              >
                <div>
                  <div className="avatar-uploader-icon">
                    <UploadOutlined />
                  </div>
                  <div style={{ marginTop: 8, fontSize: 12 }}>点击上传</div>
                </div>
              </Upload>
            </Form.Item>
            <Form.Item name="bio" label="个人简介">
              <TextArea
                rows={6}
                placeholder="请输入个人简介，让更多校友了解你..."
                showCount
                maxLength={500}
              />
            </Form.Item>
            <Divider />
            <h3 className="form-section-title">确认提交</h3>
            <p style={{ color: '#8c8c8c', marginBottom: 16 }}>
              请确认以上信息准确无误。提交后，管理员将进行审核，审核通过后您的信息将对其他校友开放。
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="login-container" style={{ padding: '40px 24px' }}>
      <Card className="login-card" style={{ maxWidth: 800 }}>
        <div className="login-title">
          <h1>校友注册</h1>
          <p>填写您的信息，加入校友网络</p>
        </div>

        <Steps current={current} className="register-steps">
          {steps.map((item) => (
            <Step key={item.title} title={item.title} icon={item.icon} />
          ))}
        </Steps>

        <Form
          form={form}
          layout="vertical"
          initialValues={{
            educationHistories: [{}],
            careerHistories: [{}],
          }}
        >
          {renderStepContent()}

          <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between' }}>
            {current > 0 && (
              <Button style={{ margin: '0 8px' }} onClick={() => prev()}>
                上一步
              </Button>
            )}
            {current === 0 && <div />}
            {current < steps.length - 1 && (
              <Button type="primary" onClick={() => next()}>
                下一步
              </Button>
            )}
            {current === steps.length - 1 && (
              <Button type="primary" onClick={() => form.submit()} loading={loading}>
                提交注册
              </Button>
            )}
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default RegisterPage;
