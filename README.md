# 运镜工作台 · Camera Motion Lab

[打开官网](https://dashizhihuan2018-source.github.io/camera-motion-lab/) · [打开三维预演台](https://dashizhihuan2018-source.github.io/camera-motion-lab/studio.html)

- 双校区漫游包含 9 个抽象机位练习。低空掠水、中轴下探使用两条相对轨迹，其余按分镜时长重新设计。仅预演，无校园模型和影片。建筑定稿后再做现场对位、遮挡复查及 UE5 渲染。
- 全球素材库按动作、出处、关键词检索。38 条外部参考中，16 条为电影摄影资料，22 条为机构原片页面。近似时间以来源版本为准。原站链接不转授转载、改编或商用许可。通用动作练习独立于原片。
- 桌面及手机需启用 WebGL 2。选择自包含 GLB 2.0，可使用 Meshopt。默认按包围盒自动编排，也可保留已有机位。用右窗取景，取起点和终点将以两点平滑路径替换该镜，可撤销。方向键逐帧，空格播放。保存 JSON 或导出带摄像机、时间线和路径辅助几何的 GLB。导入场景不随轨迹导出，但方案会记录文件名及摘要，分享前请自查。
- 所有三维依赖随站点提供，本地选取的模型仅在浏览器中处理。单位为米，+Y 向上，-Z 向前，视角为垂直视角。预演不做碰撞检测。需通过 HTTPS 或本机 localhost 使用文件摘要功能。

静态站点，可在本目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，打开 `http://127.0.0.1:8000/`。Three.js 和 MeshoptDecoder 的 MIT 声明见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
