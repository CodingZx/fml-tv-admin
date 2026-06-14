# FML-TV-ADMIN

> 本项目为[fml-tv-api](https://github.com/CodingZx/fml-tv-api)的管理页面

### Docker启动
本项目已制作Docker镜像
```
docker run -d --name fml-tv-admin \ 
    -e API_BASE_URL=http://127.0.0.1:18099 \
    -p 19099:80 \
    fmlcc/fml-tv-admin:1.0.0
```
请自行修改API_BASE_URL配置

### 使用说明

1. 使用fml-tv的默认账号登录后请先至右上角修改登录密码
![update-pwd.png](imgs/update-pwd.png)

2. 进入采集管理-站点管理中添加采集站, 播放器可不添加
![site-add.png](imgs/site-add.png)

3. 发起全量采集
![site-collect.png](imgs/site-collect.png)

4. 添加视频类型, 如动画/电影等
![tv-type.png](imgs/tv-type.png)

5. 将添加的视频类型与采集的视频类型绑定
![tv-type-bind.png](imgs/tv-type-bind.png)

6. 添加类型分组, 此数据对应纯纯看番的一级分类(MainTab)
![tv-group.png](imgs/tv-group.png)

7. 配置纯纯看番JS扩展, 请设置较为复杂的请求Token
![sysconfig.png](imgs/sysconfig.png)

### 其他说明
1. 采集站点的播放器为采集站提供的解析器, 示例https://example.com/player?url=, 如果不添加则使用ArtPlayer
2. 视频管理-视频管理为聚合全部采集站的视频(按名称合并), 可在此搜索和预览, 并可操作显示状态
3. 采集管理-采集分类是在采集过程中获取到的视频类型, 可操作显示状态, 如果设置为隐藏状态, 则对应的聚合视频全部设置为隐藏状态, 不会在纯纯看番中显示
4. 采集管理-采集视频为采集站中的视频展示, 可根据站点-采集分类进行筛选
5. 配置完毕后, 请在纯纯看番中添加JS扩展, 具体添加方式可见[fml-tv-api](https://github.com/CodingZx/fml-tv-api)的说明
6. 若只想自己使用或分享朋友使用,请在添加扩展后关闭JS扩展开关