# 霜枝来信 · Frost Branch Letter
独立静态贺卡。站点根目录运行 `python -m http.server` 后访问 `/frost-branch-letter/`。不修改现有贺卡、后端或短链制卡系统。

V2：五幕叙事、同源水晶树原画与 Canvas 弹性位移、局部手势引导、沿枝点亮花苞、旋转红果、收集五束萤火。暖窗线包含扫雪、拨窗、拉灯绳、水晶光束对位；星枝线包含扶枝、嵌入红果、沿枝点亮星光。信封连续放大、抽信和可暂停折纸、点亮纸景和唤醒细雪、手写长信、回窗前的印章和专属圣诞树粒子祝福。以原画、实体离线渲染素材与 CSS/Canvas 实时交互为主，不依赖 WebGL。原 v1 的 world.js 保留为历史源码，V2 不加载。

独立定制：修改 `config.js` 默认内容，或使用同名 URL 参数 `to`、`from`、`letter`、`wish`、`photo`（可重复）、`voice`、`music` 覆盖。使用可访问的 HTTP(S) 媒体地址。不要在 URL 中放置敏感内容。未接入已有短链制卡后端。

手写字体复用站点已有的 winter-snowglobe 文件；透光红果与纸景由 `render_assets.py` 渲染，光学水晶挂饰由 `render_prism.py` 渲染。支持触屏/鼠标和点击替代、减少动态效果设置。

背景音乐：默认播放本项目原创的冬日钢琴与钢片琴循环配乐 `winter-theme.mp3`（34 秒，`compose_winter.py` 可再生成）。首个有效手势解锁播放，右上角可暂停；客户的 `music` 参数覆盖默认曲目，语音播放期间降低背景音乐音量。
