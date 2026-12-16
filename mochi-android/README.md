# 麻薯工作台 Android APP 1.0

这是现有麻薯工作台的离线 Android 封装，不包含个人经历 JSON、账号信息或私人记录。

## 当前设计
- 使用 Capacitor 8 将现有单文件工作台封装为 Android APK。
- HTML、CSS、JavaScript 均打包在 APK 内，首次安装后可离线打开。
- 记录与照片附件保存在 Android 应用沙盒的 WebView localStorage 中；不会自动上传云端，也不会与网页浏览器自动同步。
- Android 系统文件选择器用于导入 JSON 和选择照片。
- Android 10+ 的 JSON 备份写入 Downloads/MochiWorkbench；Android 7–9 写入应用专属 Download 目录。
- Android Auto Backup 已关闭，避免应用数据被系统自动备份到云端。请定期手动导出 JSON。

## 构建
GitHub Actions 工作流名为 Build Mochi Workbench Android APK。推送本目录或 workbench/index.html 的变更后自动构建，也支持手动运行。

构建产物为个人侧载测试用 debug APK，不是 Google Play 发布包。项目源文件放在现有公开仓库，但个人记录不会写入仓库或 APK。
