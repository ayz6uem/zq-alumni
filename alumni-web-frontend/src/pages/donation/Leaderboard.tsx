import React, { useState, useEffect } from 'react';
import {
  Card,
  List,
  Avatar,
  Tag,
  Statistic,
  Row,
  Col,
  Select,
  message,
  Spin,
  Tabs,
} from 'antd';
import {
  TrophyOutlined,
  TeamOutlined,
  CalendarOutlined,
  FireOutlined,
} from '@ant-design/icons';
import { donationApi } from '@/services/donationApi';

const { Option } = Select;

const DonationLeaderboardPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [yearlyLeaderboard, setYearlyLeaderboard] = useState<any[]>([]);
  const [totalLeaderboard, setTotalLeaderboard] = useState<any[]>([]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  const mockYearlyData = [
    { alumniName: '张三', amount: 100000, rank: 1, projectName: '校友奖学金' },
    { alumniName: '李四', amount: 50000, rank: 2, projectName: '教学楼建设' },
    { alumniName: '王五', amount: 30000, rank: 3, projectName: '科研基金' },
    { alumniName: '赵六', amount: 20000, rank: 4, projectName: '校友奖学金' },
    { alumniName: '钱七', amount: 15000, rank: 5, projectName: '校园设施改善' },
    { alumniName: '孙八', amount: 10000, rank: 6, projectName: '校友奖学金' },
    { alumniName: '周九', amount: 8000, rank: 7, projectName: '教学楼建设' },
    { alumniName: '吴十', amount: 5000, rank: 8, projectName: '科研基金' },
  ];

  const mockTotalData = [
    { alumniName: '李四', amount: 250000, rank: 1, count: 5 },
    { alumniName: '张三', amount: 200000, rank: 2, count: 8 },
    { alumniName: '王五', amount: 150000, rank: 3, count: 3 },
    { alumniName: '赵六', amount: 120000, rank: 4, count: 6 },
    { alumniName: '钱七', amount: 80000, rank: 5, count: 4 },
    { alumniName: '孙八', amount: 60000, rank: 6, count: 2 },
    { alumniName: '周九', amount: 45000, rank: 7, count: 3 },
    { alumniName: '吴十', amount: 30000, rank: 8, count: 2 },
  ];

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return '#faad14';
      case 2:
        return '#bfbfbf';
      case 3:
        return '#fa8c16';
      default:
        return '#1890ff';
    }
  };

  const getRankLabel = (rank: number) => {
    switch (rank) {
      case 1:
        return '冠军';
      case 2:
        return '亚军';
      case 3:
        return '季军';
      default:
        return `${rank}`;
    }
  };

  const renderLeaderboardItem = (item: any, index: number, showCount = false) => {
    const rank = item.rank || index + 1;
    return (
      <List.Item key={index}>
        <List.Item.Meta
          avatar={
            <Avatar
              size={56}
              style={{
                backgroundColor: getRankColor(rank),
                fontSize: rank <= 3 ? 20 : 16,
                fontWeight: 'bold',
              }}
            >
              {getRankLabel(rank)}
            </Avatar>
          }
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 16, fontWeight: 600 }}>
                {item.alumniName || `校友${rank}`}
              </span>
              {rank <= 3 && (
                <Tag
                  color={
                    rank === 1
                      ? 'gold'
                      : rank === 2
                      ? 'silver'
                      : 'orange'
                  }
                  style={{ margin: 0 }}
                >
                  {rank === 1 ? 'Top 1' : rank === 2 ? 'Top 2' : 'Top 3'}
                </Tag>
              )}
            </div>
          }
          description={
            <div>
              {item.projectName && (
                <p style={{ margin: 0, color: '#8c8c8c' }}>
                  捐赠项目：{item.projectName}
                </p>
              )}
              {showCount && item.count && (
                <p style={{ margin: '4px 0 0 0', color: '#8c8c8c' }}>
                  累计捐赠 {item.count} 次
                </p>
              )}
            </div>
          }
        />
        <div
          style={{
            textAlign: 'right',
            color: '#fa8c16',
            fontSize: 20,
            fontWeight: 700,
          }}
        >
          ¥ {item.amount?.toLocaleString() || 0}
        </div>
      </List.Item>
    );
  };

  const tabItems = [
    {
      key: 'yearly',
      label: (
        <span>
          <CalendarOutlined /> 年度排行
        </span>
      ),
      children: (
        <div>
          <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Select
              value={year}
              onChange={setYear}
              style={{ width: 120 }}
            >
              {years.map((y) => (
                <Option key={y} value={y}>
                  {y}年
                </Option>
              ))}
            </Select>
            <Tag color="orange">
              <FireOutlined /> 实时更新
            </Tag>
          </div>
          <List
            dataSource={yearlyLeaderboard.length > 0 ? yearlyLeaderboard : mockYearlyData}
            renderItem={(item, index) => renderLeaderboardItem(item, index)}
          />
        </div>
      ),
    },
    {
      key: 'total',
      label: (
        <span>
          <TeamOutlined /> 累计排行
        </span>
      ),
      children: (
        <List
          dataSource={totalLeaderboard.length > 0 ? totalLeaderboard : mockTotalData}
          renderItem={(item, index) => renderLeaderboardItem(item, index, true)}
        />
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-title">捐赠排行榜</div>
        <div className="page-header-description">感谢每一位热心校友的慷慨捐赠</div>
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ textAlign: 'center' }}>
            <Statistic
              title="年度捐赠总额"
              value={800000}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#1890ff' }}
              prefix={<TrophyOutlined style={{ marginRight: 8 }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ textAlign: 'center' }}>
            <Statistic
              title="累计捐赠总额"
              value={1500000}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#52c41a' }}
              prefix={<TeamOutlined style={{ marginRight: 8 }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ textAlign: 'center' }}>
            <Statistic
              title="捐赠人数"
              value={128}
              valueStyle={{ color: '#fa8c16' }}
              prefix={<FireOutlined style={{ marginRight: 8 }} />}
            />
          </Card>
        </Col>
      </Row>

      <Card>
        <Tabs defaultActiveKey="yearly" items={tabItems} />
      </Card>
    </div>
  );
};

export default DonationLeaderboardPage;
