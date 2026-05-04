import React, { useState } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Statistic,
  Row,
  Col,
  Descriptions,
} from 'antd';
import {
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { NewsCategory } from '@/types';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const AdminNewsPage: React.FC = () => {
  const [form] = Form.useForm();
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedNews, setSelectedNews] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<NewsCategory | undefined>(undefined);

  const mockNews = [
    {
      id: 1,
      title: '2024届校友毕业典礼成功举办',
      content: '<p>2024届校友毕业典礼于今日在学校大礼堂隆重举行...</p>',
      category: NewsCategory.SCHOOL_NEWS,
      authorName: '校办',
      viewCount: 1256,
      publishedAt: '2024-10-05 10:00:00',
      createdAt: '2024-10-05 09:00:00',
    },
    {
      id: 2,
      title: '优秀校友张三回校分享创业经验',
      content: '<p>我校2010届优秀校友张三，现任某知名科技公司CEO，于今日回校为在校学生分享创业经验...</p>',
      category: NewsCategory.ALUMNI_STORY,
      authorName: '就业指导中心',
      viewCount: 892,
      publishedAt: '2024-10-03 14:00:00',
      createdAt: '2024-10-03 12:00:00',
    },
    {
      id: 3,
      title: '人工智能行业发展趋势分析',
      content: '<p>随着人工智能技术的快速发展，各行各业都在经历深刻的变革...</p>',
      category: NewsCategory.INDUSTRY_INSIGHT,
      authorName: '计算机学院',
      viewCount: 654,
      publishedAt: '2024-10-01 09:30:00',
      createdAt: '2024-09-30 15:00:00',
    },
  ];

  const getCategoryLabel = (category: NewsCategory) => {
    const categoryMap: Record<NewsCategory, string> = {
      [NewsCategory.SCHOOL_NEWS]: '校园新闻',
      [NewsCategory.ALUMNI_STORY]: '校友故事',
      [NewsCategory.INDUSTRY_INSIGHT]: '行业动态',
    };
    return categoryMap[category] || category;
  };

  const getCategoryTag = (category: NewsCategory) => {
    const colorMap: Record<NewsCategory, string> = {
      [NewsCategory.SCHOOL_NEWS]: 'blue',
      [NewsCategory.ALUMNI_STORY]: 'green',
      [NewsCategory.INDUSTRY_INSIGHT]: 'orange',
    };
    return <Tag color={colorMap[category] || 'default'}>{getCategoryLabel(category)}</Tag>;
  };

  const columns = [
    {
      title: '新闻标题',
      dataIndex: 'title',
      key: 'title',
      width: 250,
      ellipsis: true,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
      render: (category: NewsCategory) => getCategoryTag(category),
    },
    {
      title: '作者',
      dataIndex: 'authorName',
      key: 'authorName',
      width: 120,
    },
    {
      title: '浏览量',
      dataIndex: 'viewCount',
      key: 'viewCount',
      width: 80,
      render: (count: number) => (
        <span style={{ color: '#1890ff' }}>{count.toLocaleString()}</span>
      ),
    },
    {
      title: '发布时间',
      dataIndex: 'publishedAt',
      key: 'publishedAt',
      width: 150,
      render: (time: string) => dayjs(time).format('YYYY-MM-DD HH:mm'),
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
              setSelectedNews(record);
              setDetailVisible(true);
            }}
          >
            查看
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />}>
            编辑
          </Button>
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const handleCreateNews = async (values: any) => {
    setSubmitting(true);
    try {
      message.success('新闻发布成功');
      setCreateModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('发布失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">新闻管理</div>
        <div className="page-header-description">发布和管理校友新闻资讯</div>
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={6}>
          <Card bordered={false}>
            <Statistic
              title="新闻总数"
              value={mockNews.length}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card bordered={false}>
            <Statistic
              title="校园新闻"
              value={mockNews.filter((n) => n.category === NewsCategory.SCHOOL_NEWS).length}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card bordered={false}>
            <Statistic
              title="校友故事"
              value={mockNews.filter((n) => n.category === NewsCategory.ALUMNI_STORY).length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={6}>
          <Card bordered={false}>
            <Statistic
              title="总浏览量"
              value={mockNews.reduce((sum, n) => sum + n.viewCount, 0)}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Select
              placeholder="筛选分类"
              style={{ width: 150 }}
              allowClear
              value={categoryFilter}
              onChange={setCategoryFilter}
            >
              <Option value={NewsCategory.SCHOOL_NEWS}>校园新闻</Option>
              <Option value={NewsCategory.ALUMNI_STORY}>校友故事</Option>
              <Option value={NewsCategory.INDUSTRY_INSIGHT}>行业动态</Option>
            </Select>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateModalVisible(true)}
          >
            发布新闻
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={mockNews}
          rowKey="id"
          scroll={{ x: 900 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title="发布新闻"
        width={720}
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateNews}
          initialValues={{
            category: NewsCategory.SCHOOL_NEWS,
          }}
        >
          <Form.Item
            name="title"
            label="新闻标题"
            rules={[{ required: true, message: '请输入新闻标题' }]}
          >
            <Input placeholder="请输入新闻标题" maxLength={100} showCount />
          </Form.Item>

          <Form.Item
            name="category"
            label="新闻分类"
            rules={[{ required: true, message: '请选择新闻分类' }]}
          >
            <Select placeholder="请选择新闻分类">
              <Option value={NewsCategory.SCHOOL_NEWS}>校园新闻</Option>
              <Option value={NewsCategory.ALUMNI_STORY}>校友故事</Option>
              <Option value={NewsCategory.INDUSTRY_INSIGHT}>行业动态</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="authorName"
            label="作者"
            rules={[{ required: true, message: '请输入作者名称' }]}
          >
            <Input placeholder="请输入作者名称" />
          </Form.Item>

          <Form.Item
            name="content"
            label="新闻内容"
            rules={[{ required: true, message: '请输入新闻内容' }]}
          >
            <TextArea
              rows={10}
              placeholder="请输入新闻内容（支持富文本）"
              maxLength={10000}
              showCount
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button onClick={() => setCreateModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                发布新闻
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="新闻详情"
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
        {selectedNews && (
          <div>
            <h2 style={{ marginBottom: 16 }}>{selectedNews.title}</h2>
            <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
              {getCategoryTag(selectedNews.category)}
              <span style={{ color: '#8c8c8c' }}>作者：{selectedNews.authorName}</span>
              <span style={{ color: '#8c8c8c' }}>
                发布时间：{dayjs(selectedNews.publishedAt).format('YYYY-MM-DD HH:mm')}
              </span>
              <span style={{ color: '#1890ff' }}>浏览量：{selectedNews.viewCount}</span>
            </div>
            <div
              style={{
                padding: '16px 0',
                borderTop: '1px solid #f0f0f0',
                borderBottom: '1px solid #f0f0f0',
              }}
            >
              <div
                style={{
                  lineHeight: 1.8,
                  color: '#1f1f1f',
                }}
                dangerouslySetInnerHTML={{ __html: selectedNews.content }}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminNewsPage;
