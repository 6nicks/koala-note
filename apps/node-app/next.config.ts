import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  transpilePackages: ['note-ui'],
  experimental: {
    optimizePackageImports: ['antd']
  },
  // 注意：在静态导出模式下，env 配置可能不生效
  // API URL 在代码中动态获取（utils/api.ts）
  // 路径别名已在 tsconfig.json 中配置，Next.js 会自动识别
  // 如果需要使用 webpack，可以在构建时使用 --webpack 标志
};

export default nextConfig;
