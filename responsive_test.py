from playwright.sync_api import sync_playwright
import subprocess
server=subprocess.Popen(['node','server.js'])
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium')
  p=b.new_page(viewport={'width':390,'height':844})
  p.goto('http://127.0.0.1:3000')
  for phase in ['home','lobby','game']:
   if phase=='lobby':
    p.fill('#name','Nome comprido para teste')
    p.locator('button.big').first.click()
    p.get_by_text('+ Fácil').click()
    p.wait_for_selector('.player:nth-child(2)')
   if phase=='game':
    p.get_by_text('Iniciar partida').click()
    p.wait_for_selector('.playing')
    p.evaluate("key=null")
   for width in [320,375,390,768,1024,1440]:
    p.set_viewport_size({'width':width,'height':850})
    for lang in ['fr','es','en','pt']:
     p.evaluate('(l)=>language(l)',lang)
     bad=p.evaluate("""()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('button,.play-panel')].filter(el=>el.offsetWidth&&el.scrollWidth>el.clientWidth+3).map(el=>el.innerText)]""")
     assert bad==[0],(phase,width,lang,bad)
  print("72 responsive layouts OK")
finally:server.terminate()
