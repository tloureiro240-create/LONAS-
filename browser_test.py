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
  click('+ Fácil')
  click('Iniciar partida')
  p.wait_for_selector('.pick')
  assert p.evaluate('document.documentElement.scrollWidth')<=390

  def mock(route):
    url=route.request.url
    if 'player_stats' in url:
      return route.fulfill(status=503,json={})
    data=[]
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
  p.get_by_text('Cancelar inscrição',exact=True).wait_for()
  assert p.evaluate('JSON.parse(localStorage.lonasAccount).access_token')=='test'
  assert not errors,errors
  print('OK')
finally:server.terminate()
