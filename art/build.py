# From repository root, install three@0.180 and esbuild in /tmp/lbuild
import os,subprocess,base64
from playwright.sync_api import sync_playwright
modules='/tmp/lbuild/node_modules'
subprocess.run([modules+'/.bin/esbuild','art/model.js','--bundle','--outfile=/tmp/model.js'],env={**os.environ,'NODE_PATH':modules},check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 p=b.new_page()
 p.add_script_tag(path='/tmp/model.js')
 for kind,colors in [('hand',['e4ae78','b87949','75452f','cc8961']),('coin',['efb536','bac7d0','ba713d','88dcef']),('rail',['793e25'])]:
  for i,color in enumerate(colors):
   data=p.evaluate('([kind,c])=>draw(kind,c)',[kind,'#'+color])
   open(f'public/{kind}{i}.webp','wb').write(base64.b64decode(data))
