'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Layout, Row, Col, Card, Button, Typography, Empty, Space, message, Spin, Alert } from 'antd';
import { PlusOutlined, LogoutOutlined, ReloadOutlined } from '@ant-design/icons';
import { NoteCard, NoteForm } from 'note-ui';
import { notesApi, ApiError } from '../../utils/api';
import { Note } from '../../types';
import { useAuth } from '../../context/AuthContext';

const { Header, Content } = Layout;
const { Title } = Typography;

export default function DashboardPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | undefined>();
  const [error, setError] = useState('');
  const { logout } = useAuth();

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setIsLoading(true);
    setError('');
    try {
      const fetchedNotes = await notesApi.getAll();
      setNotes(fetchedNotes);
      message.success('笔记加载成功');
    } catch (err: any) {
      // 如果是401错误，不显示错误信息，因为api.ts已经处理了跳转
      if (err.status === 401) {
        return;
      }
      const errorMsg = err.message || '获取笔记失败';
      setError(errorMsg);
      message.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNote = async (data: any) => {
    try {
      await notesApi.create(data);
      setShowForm(false);
      fetchNotes();
      message.success('笔记创建成功');
    } catch (err: any) {
      if (err.status === 401) {
        return;
      }
      message.error(err.message || '创建失败');
      throw err;
    }
  };

  const handleUpdateNote = async (id: number, data: any) => {
    try {
      await notesApi.update(id, data);
      setEditingNote(undefined);
      fetchNotes();
      message.success('笔记更新成功');
    } catch (err: any) {
      if (err.status === 401) {
        return;
      }
      message.error(err.message || '更新失败');
      throw err;
    }
  };

  const handleDeleteNote = async (id: number) => {
    try {
      await notesApi.delete(id);
      fetchNotes();
      message.success('笔记删除成功');
    } catch (err: any) {
      if (err.status === 401) {
        return;
      }
      const errorMsg = err.message || '删除失败';
      setError(errorMsg);
      message.error(errorMsg);
    }
  };

  const handleLogout = () => {
    message.info('正在退出登录...');
    logout();
  };

  if (isLoading) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Content style={{ padding: '50px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
          <Spin size="large" tip="正在加载笔记...">
            <div style={{ minHeight: '200px', width: '100%' }} />
          </Spin>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 50px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={3} style={{ margin: 0 }}>
              我的笔记
            </Title>
          </Col>
          <Col>
            <Space>
              <Link href="/new">
                <Button type="primary" icon={<PlusOutlined />} size="large">
                  新建笔记
                </Button>
              </Link>
              <Button
                onClick={fetchNotes}
                icon={<ReloadOutlined />}
                loading={isLoading}
                size="large"
              >
                刷新
              </Button>
              <Button
                onClick={handleLogout}
                icon={<LogoutOutlined />}
                size="large"
                danger
              >
                退出登录
              </Button>
            </Space>
          </Col>
        </Row>
      </Header>

      <Content style={{ padding: '50px' }}>
        {error && (
          <div style={{ marginBottom: 24 }}>
            <Alert
              message="加载失败"
              description={error}
              type="error"
              showIcon
              closable
              onClose={() => setError('')}
              action={
                <Button size="small" onClick={fetchNotes} loading={isLoading}>
                  重试
                </Button>
              }
            />
          </div>
        )}

        {notes.length === 0 && !error ? (
          <Empty
            description={
              <div>
                <p style={{ fontSize: '16px', marginBottom: '8px' }}>还没有任何笔记</p>
                <p style={{ fontSize: '14px', color: '#999' }}>点击下方按钮开始创建您的第一篇笔记吧！</p>
              </div>
            }
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Link href="/new">
              <Button type="primary" size="large" icon={<PlusOutlined />}>
                创建第一篇笔记
              </Button>
            </Link>
          </Empty>
        ) : (
          <Row gutter={[16, 16]}>
            {notes.map((note) => (
              <Col key={note.id} xs={24} sm={12} lg={8}>
                <NoteCard
                  note={note}
                  onEdit={setEditingNote}
                  onDelete={handleDeleteNote}
                />
              </Col>
            ))}
          </Row>
        )}
      </Content>

      {(showForm || editingNote) && (
        <NoteForm
          note={editingNote}
          open={showForm || !!editingNote}
          onSave={editingNote ? handleUpdateNote : handleCreateNote}
          onCancel={() => {
            setShowForm(false);
            setEditingNote(undefined);
          }}
        />
      )}
    </Layout>
  );
}
