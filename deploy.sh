#!/bin/sh
# 把 site/ 同步到 Nectar 上的 /var/www/pte（会删除服务器上多余的文件）
# 网址：http://203.101.231.227/pte/
set -e
cd "$(dirname "$0")"
rsync -av --delete site/ nectar-cfdem:/var/www/pte/
