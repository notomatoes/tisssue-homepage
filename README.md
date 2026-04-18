# Tisssue Homepage

Three.js 3D 主页：抽出纸巾并在纸面展示隐私政策摘要。

## 本地开发

```bash
npm install
npm run dev
```

## 构建产物

```bash
npm run build
```

构建输出目录为 `dist/`。

## GitHub 托管

在 `homepage` 目录执行：

```bash
git init
git add .
git commit -m "feat: add Three.js tissue box homepage"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

## Vercel 部署

在 `homepage` 目录执行：

```bash
npm i -g vercel
vercel login
vercel
vercel --prod
```

## 绑定 `tisssue.com`（域名在 Cloudflare）

1. 在 Vercel 项目里添加域名：`tisssue.com` 和 `www.tisssue.com`  
2. 查看 Vercel 提示的 DNS 记录（CLI 可用 `vercel domains inspect tisssue.com`）
3. 到 Cloudflare DNS 添加对应记录（通常为）
   - `@` -> `A` -> `76.76.21.21`
   - `www` -> `CNAME` -> `cname.vercel-dns-0.com`
4. 等待解析生效，Vercel 自动签发 SSL。

如果 Vercel 域名验证失败，先将相关记录临时设为 **DNS only**（灰云）再重试验证。
