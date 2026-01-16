import React from 'react';
import { Card, Button, Typography, Space } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { Note } from '../types';

const { Text, Paragraph } = Typography;

export interface NoteCardProps {
  note: Note;
  onDelete: (id: number) => void;
  onEdit: (note: Note) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, onDelete, onEdit }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card
      hoverable
      style={{ marginBottom: 16 }}
      actions={[
        <Button
          key="edit"
          type="link"
          icon={<EditOutlined />}
          onClick={() => onEdit(note)}
        >
          编辑
        </Button>,
        <Button
          key="delete"
          type="link"
          danger
          icon={<DeleteOutlined />}
          onClick={() => onDelete(note.id)}
        >
          删除
        </Button>,
      ]}
    >
      <Card.Meta
        title={
          <Text strong style={{ fontSize: 18 }}>
            {note.title}
          </Text>
        }
      />
      <Paragraph
        ellipsis={{ rows: 3, expandable: true }}
        style={{ color: '#666', marginTop: 16 }}
      >
        {note.content || '无内容'}
      </Paragraph>
      <Text type="secondary" style={{ fontSize: 12 }}>
        创建于 {formatDate(note.created_at)}
      </Text>
    </Card>
  );
};

export default NoteCard;