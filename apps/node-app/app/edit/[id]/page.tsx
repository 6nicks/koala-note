// 服务器组件：处理静态参数生成
export async function generateStaticParams() {
  // 为静态导出生成静态参数
  // 返回一个占位符，确保路由结构被生成
  // 实际的笔记ID将在客户端通过 useParams 获取
  // 如果需要预生成特定页面，可以返回具体的ID数组，例如：
  // return [{ id: '1' }, { id: '2' }];
  return [{ id: 'placeholder' }];
}

// 注意：静态导出模式下不能使用 dynamicParams
// 所有路由参数必须在 generateStaticParams 中预定义

// 导入客户端组件
import EditNotePageClient from './EditNotePageClient';

// 服务器组件包装器
export default function EditNotePage() {
  return <EditNotePageClient />;
}
