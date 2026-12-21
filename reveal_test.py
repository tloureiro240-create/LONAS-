import os, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
root='http://127.0.0.1:3000'
server=subprocess.Popen(['node','server.js'])
try:
 for _ in range(25):
  try:
   urllib.request.urlopen(root,timeout=.25).close()
   break
  except OSError:time.sleep(.12)
 with sync_playwright() as pw:
  browser=pw.webkit.launch() if os.environ.get('TEST_WEBKIT') else pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  mobile=dict(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=3)
  a=browser.new_context(**mobile).new_page()
  b=browser.new_context(**mobile,reduced_motion='reduce').new_page()
  errors=[]
  for p in (a,b):
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.goto(root)
  def click(p,label): p.get_by_role('button',name=label,exact=True).first.click()
  a.fill('#name','Ana'); a.locator('button.big').click()
  a.wait_for_selector('.invitecode b')
  room=a.locator('.invitecode b').inner_text()
  click(b,'Encontrar sala'); b.fill('#name','Bia'); b.fill('#code',room)
  click(b,'Entrar na sala')
  a.wait_for_function('s.players.length===2')
  click(a,'Iniciar partida')
  for rnd in range(1,6):
   for p in (a,b):
    p.wait_for_function(f's.round==={rnd}&&s.phase==="coins"')
    click(p,'Esconder 1 moedas')
   for p in (a,b):p.wait_for_function('s.phase==="guess"')
   who=[a,b] if rnd%2 else [b,a]
   if rnd==5:assert a.get_by_text('🏆 GRANDE FINAL',exact=True).is_visible()
   else:assert not a.get_by_text('🏆 GRANDE FINAL',exact=True).is_visible()
   click(who[0],'Palpite de 2 moedas')
   who[1].wait_for_function('s.turn===s.me')
   # Capture UI transitions in the first browser, independent of Playwright polling delays.
   a.evaluate("""window.revealFrames=[];window.revealObserver=new MutationObserver(()=>{
     const result=document.querySelector('.total-coins');
     const c=[...document.querySelectorAll('.hand-open')].length;
     if(c||document.querySelector('.reveal-pending')||result)
       revealFrames.push({c,total:!!result,particles:document.querySelectorAll('.reveal-shower i').length});
   });revealObserver.observe(document.body,{childList:true,subtree:true});""")
   click(who[1],'Palpite de 1 moedas')
   for p in (a,b):p.get_by_text('Total: 2 moedas',exact=True).wait_for()
   frames=a.evaluate('revealObserver.disconnect();revealFrames')
   assert any(f['c']==1 and not f['total'] for f in frames),frames
   assert not any(f['total'] and f['c']<2 for f in frames),frames
   assert b.locator('.reveal-shower').count()==0
   if rnd<5:
    assert a.locator('.reveal-shower').count()==0
    if rnd==2:
     ctx=a.context
     ctx.set_offline(True)
     a.wait_for_function("document.querySelector('#error').textContent.includes('Ligação')")
     ctx.set_offline(False)
     a.wait_for_function("!document.querySelector('#error').textContent")
     assert a.evaluate('s.code')==room
    click(a,'Próxima ronda')
   else:
    assert a.get_by_text('🏆 Ana venceu o jogo!',exact=True).is_visible()
    a.wait_for_selector('.reveal-shower i',state='attached')
    assert a.locator('.reveal-shower i').count()==18
    assert a.locator('.reveal-shower i').evaluate_all("es=>new Set(es.map(e=>e.style.animationDelay)).size")==18
    a.locator('.reveal-shower').wait_for(state='detached')
    assert a.get_by_role('button',name='Desforra imediata').is_visible()
  assert not errors,errors
  print('PASS: two mobile sessions, five rounds, 2–2, stagger, winner, reduced motion and reconnect')
finally:
 server.terminate()
 server.wait(timeout=5)
