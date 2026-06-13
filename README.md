# FML-TV-ADMIN

> 本项目为[fml-tv-api](https://github.com/CodingZx/fml-tv-api)的管理页面

### Docker启动
本项目已制作Docker镜像
```
docker run -d --name fml-tv-admin \ 
    -e API_BASE_URL=http://127.0.0.1:18099
    -p 19099:80 \
    fmlcc/fml-tv-admin:1.0.0
```
请自行修改配置


