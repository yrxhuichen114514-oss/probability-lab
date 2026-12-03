# 概率论刷题室

个人备考用静态站点：分章知识点 + 7 套概率论专业课模拟卷 + 即时判分 + 拍照批改。

## 说明

- 题库与答案以 **AES-256-GCM 密文** 形式存放，访问口令不在仓库中。
- 学习记录、错题、收藏、成绩只保存在浏览器 `localStorage`。
- 拍照批改需要自行配置一个支持图片的 OpenAI 兼容接口；照片会直接发送给该服务商。
- 网站为 PWA，可添加到手机主屏幕；第二次打开会缓存站点资源。

## 本地预览

```bash
python -m http.server 8765 -d app
# 打开 http://127.0.0.1:8765
```

## 目录

- `index.html` / `assets/`：前端
- `data/content.enc.json`：加密题库
- `manifest.webmanifest` / `sw.js`：PWA

> 内容仅供个人学习使用，请勿传播。
