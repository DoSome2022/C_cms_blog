import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 1. 保持你原本的寫法，直接放在最外層
  reactCompiler: true,

  // 2. 加入 images 設定來解決圖片報錯
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'testoss-img-pan.oss-cn-hongkong.aliyuncs.com',
        port: '',
        pathname: '/**',
      },
      // 新增下面這組設定
      {
        protocol: 'https',
        hostname: 'c-cms-blog.oss-cn-hongkong.aliyuncs.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
