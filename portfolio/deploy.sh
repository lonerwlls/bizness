#!/bin/bash
# Выкладка портфолио + резюме на https://arthur-montage.netlify.app (ключ Netlify подставляет прокси окружения)
set -e
cd "$(dirname "$0")"
SITE=d838fdd9-3b4b-40b0-ac88-689e051ee096
rm -rf dist site.zip && mkdir -p dist/resume
cp -r web/index.html web/reel.mp4 web/v web/p dist/ && cp -r resume/index.html resume/p dist/resume/
python3 - <<'PY'
import re
for f,t,d,img in [('dist/index.html','Монтаж шортсов — портфолио','Шоурил и лучшие работы: Reels, TikTok, Shorts. Цены и контакты.','p/reel.jpg'),
                  ('dist/resume/index.html','Артур — монтажёр шортсов, резюме','2 года в монтаже шортсов, Premiere Pro и After Effects, ролики на 1 млн+ просмотров.','resume/p/w1.jpg')]:
    s=open(f).read(); s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
    og=f'<meta property="og:title" content="{t}">\n<meta property="og:description" content="{d}">\n<meta property="og:image" content="https://arthur-montage.netlify.app/{img}">\n<meta name="description" content="{d}">\n'
    open(f,'w').write(s.replace('<link rel="preconnect"',og+'<link rel="preconnect"',1))
PY
(cd dist && zip -qr ../site.zip .)
curl -s -X POST "https://api.netlify.com/api/v1/sites/$SITE/deploys" -H "Authorization: Bearer proxy-injected" \
  -H "Content-Type: application/zip" --data-binary @site.zip | python3 -c "import sys,json;d=json.load(sys.stdin);print(d.get('state'),d.get('error_message'))"
