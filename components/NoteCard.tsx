'use client';

import { Note } from '../apps/node-app/types';
import Link from 'next/link';
import MarkdownRenderer from './MarkdownRenderer';

interface NoteCardProps {
  note: Note;
  onDelete: (id: number) => void;
}

export default function NoteCard({ note, onDelete }: NoteCardProps) {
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
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-semibold text-gray-900 flex-1 mr-2">
          {note.title}
        </h3>
        <div className="flex space-x-2">
          <Link
            href={`/edit/${note.id}`}
            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
          >
            编辑
          </Link>
          <button
            onClick={() => onDelete(note.id)}
            className="text-red-600 hover:text-red-800 font-medium text-sm"
          >
            删除
          </button>
        </div>
      </div>
      <MarkdownRenderer
        content={note.content || ''}
        className="text-gray-600 mb-4"
      />
      <div className="text-sm text-gray-400">
        创建于 {formatDate(note.created_at)}
      </div>
    </div>
  );
}