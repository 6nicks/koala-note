import React, { useState } from 'react';
import { Modal, Form, Input, Button, message, Space } from 'antd';
import type { Note, CreateNoteData, UpdateNoteData } from '../types';

const { TextArea } = Input;

// Type assertion for React 19 compatibility with antd
const ModalComponent = Modal as any;
const FormComponent = Form as any;
const InputComponent = Input as any;
const TextAreaComponent = TextArea as any;
const ButtonComponent = Button as any;
const SpaceComponent = Space as any;

export interface NoteFormProps {
  note?: Note;
  open: boolean;
  onSave: (dataOrId: CreateNoteData | number, data?: UpdateNoteData) => Promise<void>;
  onCancel: () => void;
}

const NoteForm: React.FC<NoteFormProps> = ({ note, open, onSave, onCancel }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!note;

  const handleSubmit = async (values: any) => {
    setError('');
    setLoading(true);

    try {
      if (isEditing && note) {
        await onSave(note.id, { title: values.title, content: values.content });
      } else {
        await onSave({ title: values.title, content: values.content });
      }
      form.resetFields();
      onCancel();
    } catch (err: any) {
      setError(err.message || '保存失败');
      message.error(err.message || '保存失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalComponent
      title={isEditing ? '编辑笔记' : '创建新笔记'}
      open={open}
      onCancel={onCancel}
      footer={null}
      width={720}
      destroyOnClose
    >
      {error && (
        <div style={{ marginBottom: 16, padding: 12, background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 4 }}>
          <span style={{ color: '#ff4d4f' }}>{error}</span>
        </div>
      )}

      <FormComponent
        form={form}
        layout="vertical"
        initialValues={note ? { title: note.title, content: note.content } : {}}
        onFinish={handleSubmit}
      >
        <FormComponent.Item
          label="标题"
          name="title"
          rules={[{ required: true, message: '请输入标题' }]}
        >
          <InputComponent placeholder="输入笔记标题" />
        </FormComponent.Item>

        <FormComponent.Item
          label="内容"
          name="content"
          rules={[{ required: true, message: '请输入内容' }]}
        >
          <TextAreaComponent
            rows={8}
            placeholder="输入笔记内容"
            showCount
            maxLength={5000}
          />
        </FormComponent.Item>

        <FormComponent.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <SpaceComponent>
            <ButtonComponent onClick={onCancel}>
              取消
            </ButtonComponent>
            <ButtonComponent
              type="primary"
              htmlType="submit"
              loading={loading}
            >
              {loading ? '保存中...' : '保存'}
            </ButtonComponent>
          </SpaceComponent>
        </FormComponent.Item>
      </FormComponent>
    </ModalComponent>
  );
};

export default NoteForm;