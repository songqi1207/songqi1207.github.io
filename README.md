# 麻薯工作台 Android V1.0

独立 Android WebView 壳与 V0.11 网页逻辑离线副本。不含私人数据，不声明 INTERNET 权限。main 原网站不变。

构建：JDK 17、Android SDK 35、Gradle 8.9、AGP 8.7.3。运行 `gradle :app:assembleDebug`，APK 在 app/build/outputs/apk/debug/app-debug.apk。

数据：在 更多 → 数据管理 导入原网页版导出的备份，或导入私人沉淀 JSON。卸载前备份。相册与导入使用系统文件选择器，导出用系统保存对话框。可选启动应用锁使用手机屏幕锁验证，不等同于数据加密。无跨设备同步。试用版使用 debug 签名；正式升级前须固定签名密钥，否则不能覆盖安装。
