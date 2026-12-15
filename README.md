# 建筑运镜工作台

[在线选镜](https://dashizhihuan2018-source.github.io/camera-motion-lab/#library) · [GLB 预演](https://dashizhihuan2018-source.github.io/camera-motion-lab/studio.html) · [智能体索引](https://dashizhihuan2018-source.github.io/camera-motion-lab/api/catalog.json)

只收录以建筑空间为主体的镜头。24 段建筑原片节选来自 14 个公开片源，同一部原片可包含多段不同机位。另有 8 条电影空间技法示意和 7 条双校区分镜练习。全部预览为本站存储的 1920×1080 静音 MP4。

在卡片上单击即可播放。可全屏、拖动、变速、循环或按筛选结果连播。点击「复制调用」可粘贴给智能体。点击「复制直链」可直接在播放器里打开 MP4。下载完整 ZIP 并解压，双击 index.html 即可离线看片，请保留其相邻目录。

## 程序调用

详见 [llms.txt](llms.txt)。通过浏览器或标准 HTTP 客户端读取静态 JSON，在线使用绝对 URL，本地使用相对路径。以下 Python 示例筛选原片并验证首条结果。

```python
import hashlib, json, urllib.request
url = 'https://dashizhihuan2018-source.github.io/camera-motion-lab/api/catalog.json'
catalog = json.load(urllib.request.urlopen(url, timeout=30))
clip = next(x for x in catalog['items'] if x['is_source_excerpt'] and x['space']=='入口')
data = urllib.request.urlopen(clip['mp4_url'], timeout=60).read()
assert hashlib.sha256(data).hexdigest() == clip['sha256']
print(clip['title'], clip['credit'], clip['license_url'])
```

## 使用边界

[逐条来源、署名和许可](CREDITS.md)。仅对原片片段做静音、截取、加署名与转码。影视分析使用独立设计的抽象几何与机位，不含电影画面。东南大学双校区案例按分镜时长改编，仅供机位模拟，待建筑最终定稿后再行 UE5 渲染。本站不含校园模型或试拍。

GLB 工作台需 WebGL 2，支持自包含的 GLB 2.0 与 Meshopt。模型留在本机。可查看双窗、编辑起止机位、逐帧播放、保存 JSON 或导出带摄影机的轨迹 GLB。自载的场景不会随轨迹导出，方案可能含文件名及摘要。预演不做碰撞检测。可使用 HTTPS 或本地服务以确保浏览器文件摘要功能正常。

三维组件见 [Three.js 和 MeshoptDecoder MIT 许可](THREE-LICENSE.txt)。
