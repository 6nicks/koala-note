'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { notesApi } from '@/utils/api';
import { Note } from '@/types';
import ProtectedRoute from '@/components/ProtectedRoute';
import dynamic from 'next/dynamic';
import Link from 'next/link';

// Dynamically import the markdown editor to avoid SSR issues
const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  { ssr: false }
);

export default function EditNotePageClient() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const noteId = params?.id as string;

  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [isPreview, setIsPreview] = useState(false);

  useEffect(() => {
    if (noteId) {
      fetchNote();
    }
  }, [noteId]);

  const fetchNote = async () => {
    try {
      const fetchedNote = await notesApi.getById(parseInt(noteId));
      setNote(fetchedNote);
      setTitle(fetchedNote.title);
      setContent(fetchedNote.content || '');
    } catch (err: any) {
      setError(err.message || '获取笔记失败');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setError('请输入标题');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      await notesApi.update(parseInt(noteId), { title, content });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || '保存失败');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    router.push('/dashboard');
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!note) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 text-lg mb-4">笔记不存在</p>
            <Link
              href="/dashboard"
              className="text-blue-600 hover:text-blue-800"
            >
              返回笔记列表
            </Link>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-4">
                <Link
                  href="/dashboard"
                  className="text-gray-500 hover:text-gray-700"
                >
                  ← 返回
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">编辑笔记</h1>
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setIsPreview(!isPreview)}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    isPreview
                      ? 'bg-gray-200 text-gray-700'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  {isPreview ? '编辑' : '预览'}
                </button>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 text-sm font-medium"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? '保存中...' : '保存'}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6">
              <div className="mb-6">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  标题
                </label>
                <input
                  id="title"
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                  placeholder="输入笔记标题"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  内容（支持 Markdown）
                </label>
                <div className="border border-gray-300 rounded-md overflow-hidden">
                  <MDEditor
                    value={content}
                    onChange={(val) => setContent(val || '')}
                    preview={isPreview ? 'preview' : 'edit'}
                    height={600}
                    hideToolbar={false}
                    visibleDragbar={false}
                    data-color-mode="light"
                    extraCommands={[
                      {
                        name: 'bold',
                        keyCommand: 'bold',
                        buttonProps: { 'aria-label': 'Insert bold text' },
                        icon: (
                          <svg width="12" height="12" viewBox="0 0 20 20">
                            <path fill="currentColor" d="M6 4v12h4.5c1.5 0 2.5-1 2.5-2.5S12 11 10.5 11H8V4H6zm2 5h2.5c.5 0 1 .5 1 1s-.5 1-1 1H8V9z"/>
                          </svg>
                        ),
                        execute: (state, api) => {
                          api.replaceSelection(`**${state.selectedText}**`);
                        },
                      },
                    ]}
                  />
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-500">
                <p>提示：</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>使用 **粗体** 或 *斜体* 来强调文本</li>
                  <li>使用 # ## ### 来创建标题</li>
                  <li>使用 - 或 * 来创建列表</li>
                  <li>使用 `代码` 来显示行内代码</li>
                  <li>使用 ``` 来创建代码块</li>
                  <li>使用 [文本](链接) 来添加链接</li>
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

