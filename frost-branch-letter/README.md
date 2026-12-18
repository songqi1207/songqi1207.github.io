# 霜枝来信 · Frost Branch Letter

独立静态贺卡。直接在站点根目录运行 `python -m http.server` 后访问 `/frost-branch-letter/`。保留原有贺卡和定制系统，不修改共享代码或资源。

五幕叙事：擦霜推窗、霜林摘果、暖窗／星枝双路线、拖拽抽信和立体折纸、回到窗前。原创新绘场景与 Three.js 实时交互特写结合；无 WebGL 时使用二维交互降级。红果和结束纸景由 `render_assets.py` 使用 Blender 离线渲染。

独立定制：修改 `config.js` 默认内容，或使用同名 URL 参数 `to`、`from`、`letter`、`wish`、`photo`（可重复）、`voice`、`music` 覆盖。媒体使用可访问的 HTTP(S) 地址。不接入已有短链制卡后端；不要在 URL 中放置敏感内容。

手写字体与 Three.js 复用站点已有的 winter-snowglobe 文件。优先触屏并保留键盘及点按替代操作。
