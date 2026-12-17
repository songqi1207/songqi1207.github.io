# 冬日水晶球 · Winter Snowglobe

纯静态电子贺卡，可直接由 GitHub Pages 托管。无需服务器、数据库、构建工具或第三方 CDN。

- `index.html` / `style.css` / `app.js`：入口、控制与定制。
- `world.js`：Three.js 三维雪景、礼物、照片与粒子动画。
- `fallback.js`：无 WebGL 设备的沉浸式兼容画面。
- `three.min.js`：本地 Three.js（见 THREE-LICENSE.txt）。
- `handwriting.woff`：手写字体 Zhi Mang Xing（见 FONT-OFL.txt）。

打开页面后点击水晶球，摇动手机或点击飘雪，再进入村庄拆礼物。点击右上角定制按钮填写收件人、长信及可公开访问的 HTTPS 媒体地址，生成独立分享链接。定制信息位于链接片段；此方式不提供访问控制，请勿用于敏感私人资料。自定义照片服务器需允许跨域加载，以用于三维材质。

测试：JavaScript 语法检查；Three.js 几何与动画逻辑模拟测试（680 帧）；浏览器兼容模式交互验证。当前测试环境无 GPU，实际 WebGL 渲染及手机运动传感器尚需真实设备验证。
