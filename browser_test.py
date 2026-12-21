from playwright.sync_api import sync_playwright
import subprocess
server=subprocess.Popen(['node','server.js'])
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  p=b.new_page(viewport={'width':390,'height':844})
  p.set_default_timeout(2500)
  errors=[]
  p.on('pageerror',lambda e: errors.append(e))
  p.goto('http://127.0.0.1:3000')
  p.evaluate("localStorage.setItem('lonasHistory',JSON.stringify([{win:true}]))")
  p.reload()
  def click(t):p.get_by_text(t,exact=True).first.click()
  p.locator('#club summary').click()
  click('EN')
  click('Sapphire · Buy 10 🪙')
  assert '10 🪙' in p.locator('#club summary').inner_text()
  p.reload()
  assert p.locator('html').get_attribute('data-finish')=='blue'
  p.fill('#name','Test')
  p.locator('button[onclick*="act(\'create\'"]').first.click()
  click('Cup')
  click('+ Easy')
  click('Start game')
  p.wait_for_selector('.pick')
  assert p.evaluate('document.documentElement.scrollWidth')<=390
  assert not p.locator('#account-panel').is_visible()
  assert not p.locator('header').is_visible()
  p.locator('.invitebar [aria-label="Settings"]').click()
  assert p.locator('#leave-game').is_visible()
  p.select_option('#language','fr')
  click('Fermer')
  assert 'PIÈCES' in p.locator('.phase-banner').inner_text()
  p.evaluate("language('pt')")
  room=p.evaluate('s.code')
  p.context.set_offline(True)
  p.wait_for_function("document.querySelector('#error').textContent.includes('Ligação')")
  p.context.set_offline(False)
  p.wait_for_function("!document.querySelector('#error').textContent")
  p.reload()
  p.wait_for_selector('.playing')
  assert p.evaluate('s.code')==room
  for width in [320,390,1280]:
   p.set_viewport_size({"width":width,"height":850})
   for count in range(2,11):
    # Exercise the reveal layout with long names.
    assert p.evaluate("""count=>{
      const original=s
      s={...s,players:Array.from({length:count},(_,i)=>({...s.players[0],id:i||s.me,name:"Nome longo de jogador",ready:true,coins:3,guess:12})),phase:"result"}
      render()
      const table=document.querySelector(".playing").getBoundingClientRect()
      const seats=[...document.querySelectorAll(".playing .player")].map(el=>el.getBoundingClientRect())
      const ok=table.width>table.height && table.left>=0 && table.right<=innerWidth && seats.every((a,i)=>seats.slice(i+1).every(b=>a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top))
      s=original;render();return ok
    }""",count),(width,count)

  # Simulate the account service without using credentials or a real profile.
  owned=[]
  def mock(route):
    url=route.request.url
    if 'player_stats' in url:
      return route.fulfill(status=503,json={})
    data=[]
    if '/rpc/lonas_club' in url:
      payload=route.request.post_data_json
      if payload.get('cmd')=='buy':owned.append(payload['item'])
      data={'claimed':[],'balance':40-len(owned)*20,'owned':owned,'worn':owned,'xp':200,'badges':['Primeira vitória'],'played':3,'wins':1,'total':1}
    if '/auth/v1/user' in url:data={'id':'abc','email':'abc@example.org'}
    if '/profiles?' in url:data=[{'id':'abc'}]
    if '/tournaments?' in url:
      data=[{'id':'xyz','title':'Copa','starts_at':'2099-01-01T10:00:00Z','status':'open'}]
    if '/tournament_entries?' in url and 'user_id=eq.abc' in url:
      data=[{'tournament_id':'xyz'}]
    route.fulfill(json=data)
  p.route('https://*.supabase.co/**',mock)
  p.evaluate("localStorage.setItem('lonasAccount',JSON.stringify({access_token:'test'}))")
  p.reload()
  p.get_by_text('Cancelar inscrição',exact=True).wait_for(state='attached')
  assert p.evaluate('JSON.parse(localStorage.lonasAccount).access_token')=='test'
  p.evaluate("clearSession()")
  p.reload()
  click('Moeda de gelo · 20 🪙')
  p.get_by_text('Moeda de gelo · Retirar',exact=True).wait_for()
  assert owned==['ice']
  assert 'coin3.webp' in p.evaluate("document.documentElement.style.getPropertyValue('--metal')")
  p.evaluate("language('es')")
  assert p.get_by_text('Crear sala',exact=True).first.is_visible()
  assert p.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active)")
  assert not errors,errors
  print('OK')
finally:server.terminate()
