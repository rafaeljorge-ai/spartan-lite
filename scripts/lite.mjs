import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = 'http://localhost:8789'
const browser = await chromium.launch()
try {
  for (const width of [1440,390]) {
    const page = await browser.newPage({viewport:{width,height:900},acceptDownloads:true})
    page.setDefaultTimeout(10000)
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('WebAuthn.enable')
    await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{
      protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,
      isUserVerified:true,automaticPresenceSimulation:true
    }})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('request',r=>{if(!r.url().startsWith(base+'/'))errors.push('external request')})
    const button = name => page.getByRole('button',{name,exact:true})
    const check = async () => {
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    }
    await page.addInitScript(()=>{let id=99;Object.defineProperty(crypto,"randomUUID",{value:()=> "water-"+id--})})
    await page.goto(base+'/lite')
    await button('Criar conta gratuita').waitFor()
    await check()
    if(process.env.SCREENSHOT_DIR) await page.screenshot({path:process.env.SCREENSHOT_DIR+'/entrada-'+width+'.png'})
    await button('Criar conta gratuita').click()
    const code = await page.getByTestId('recovery-code').innerText()
    await button('Guardei meu código').click()
    const series = page.locator('[data-set="squat-1"]')
    const marked = async value => {
      await page.locator('[data-set="squat-1"][aria-pressed="'+value+'"]:enabled').waitFor()
    }
    await marked(false)
    await series.click()
    await marked(true)
    await check()
    await page.reload()
    await marked(true)
    if(process.env.SCREENSHOT_DIR) await page.screenshot({path:process.env.SCREENSHOT_DIR+'/lite-'+width+'.png',fullPage:true})
    await button('Configurações').click()
    await button('Sair da conta').click()
    await button('Entrar com chave de acesso').waitFor()
    assert.equal((await page.request.get(base+'/api/daily')).status(),401)
    await button('Entrar com chave de acesso').click()
    await marked(true)
    const response=await page.request.get(base+'/api/daily/export')
    assert.equal(response.status(),200)
    assert.equal((await response.json()).records.length,1)
    const change=async selector=>{
      const confirmed=page.waitForResponse(r=>r.url()===base+'/api/daily'&&r.request().method()==='POST'&&r.ok())
      await page.locator(selector).click()
      await confirmed
      await page.getByText('Registros salvos na sua conta.').waitFor()
    }
    await change('[data-meal="cafe"]')
    await change('[data-sleep="8"]')
    await change('[data-water="250"]')
    await change('[data-water="500"]')
    await change('[data-testid="water-undo"]')
    const records=(await (await page.request.get(base+'/api/daily/export')).json()).records
    assert.deepEqual(records.filter(r=>r.kind==='water'&&r.value).map(r=>r.value),[250])
    assert.equal(records.find(r=>r.kind==='sleep').value,480)
    if(width===390){
      const fresh=await browser.newPage({viewport:{width,height:900}})
      fresh.setDefaultTimeout(10000)
      const device=await fresh.context().newCDPSession(fresh)
      await device.send('WebAuthn.enable')
      await device.send('WebAuthn.addVirtualAuthenticator',{options:{
        protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,
        isUserVerified:true,automaticPresenceSimulation:true
      }})
      await fresh.goto(base+'/lite')
      await fresh.getByText('Perdi minha chave').click()
      await fresh.getByLabel('Código de recuperação').fill(code)
      await fresh.getByText('Criar nova chave de acesso').click()
      assert.ok((await fresh.getByTestId('recovery-code').innerText())!==code)
      await fresh.getByText('Guardei meu código').click()
      await fresh.locator('[data-set="squat-1"][aria-pressed="true"]').waitFor()
      assert.equal((await page.request.get(base+'/api/daily')).status(),401)
      const old=await page.request.post(base+'/api/auth/recover/options',{headers:{origin:base},data:{code}})
      assert.equal(old.status(),400)
      await page.reload()
      const denied=page.waitForResponse(r=>r.url().endsWith('/login/verify'))
      await button('Entrar com chave de acesso').click()
      assert.equal((await denied).status(),400)
      await fresh.getByText('Excluir meus registros').click()
      const erased=fresh.waitForResponse(r=>r.request().method()==='DELETE'&&r.ok())
      await fresh.getByText('Confirmar exclusão').click()
      await erased
      assert.equal((await (await fresh.request.get(base+'/api/daily/export')).json()).records.length,0)
      await fresh.getByRole('button',{name:'Configurações'}).click()
      await fresh.getByText('Excluir minha conta',{exact:true}).click()
      assert.equal((await fresh.request.get(base+'/api/daily')).status(),200)
      await fresh.getByText('Excluir conta definitivamente').click()
      await fresh.getByText('Criar conta gratuita').waitFor()
      assert.equal((await fresh.request.get(base+'/api/daily')).status(),401)
      await fresh.close()
      console.log('Recovery, old credentials denied, data preserved, confirmed delete OK')
    }
    if(width===1440){
      await button('Editar plano').click()
      await page.getByLabel('Nome',{exact:true}).first().fill('Treino fictício editado')
      await page.getByLabel('Meta de água em ml').fill('2500')
      const saved=page.waitForResponse(r=>r.url().endsWith('/daily/plan')&&r.request().method()==='PUT')
      await button('Salvar nova versão').click()
      assert.equal((await saved).status(),200)
      await page.getByRole('heading',{name:'Treino fictício editado'}).waitFor()
      await marked(false)
      await series.click()
      await marked(true)
      await page.reload()
      await marked(true)
      const exported=await (await page.request.get(base+'/api/daily/export')).json()
      assert.equal(exported.plans.length,1)
      assert.ok(exported.records.some(r=>r.item==='p1_squat-1'))
      const plan=await (await page.request.get(base+'/api/daily')).json()
      const stale=await page.request.put(base+'/api/daily/plan',{headers:{origin:base},data:{version:0,plan:{waterGoal:2500,exercises:plan.plan.exercises}}})
      assert.equal(stale.status(),409)
      await button('Editar plano').click()
      await page.getByLabel('Nome',{exact:true}).first().fill('Segundo treino fictício')
      const changed=page.waitForResponse(r=>r.url().endsWith('/daily/plan')&&r.request().method()==='PUT')
      await button('Salvar nova versão').click()
      assert.equal((await changed).status(),200)
      await marked(false)
      await page.getByText('Histórico',{exact:true}).click()
      await page.getByText('Treino fictício editado · série 1 · v1',{exact:false}).waitFor()
      const beforeDelete=await (await page.request.get(base+'/api/daily/export')).json()
      assert.equal(beforeDelete.plans.length,2)
      let status=200
      for(let i=0;i<=120 && status===200;i++){
        status=(await page.request.post(base+'/api/daily',{headers:{origin:base},data:{day:'2026-12-17',kind:'meal',item:'cafe',value:1}})).status()
      }
      assert.equal(status,429)
      assert.equal((await page.request.get(base+'/api/daily/export')).status(),200)
      console.log('Local quota 429, export available')
      const erased=page.waitForResponse(r=>r.request().method()==='DELETE'&&r.ok())
      await button('Excluir meus registros').click()
      await button('Confirmar exclusão').click()
      await erased
      const afterDelete=await (await page.request.get(base+'/api/daily/export')).json()
      assert.equal(afterDelete.plans.length,0)
      assert.equal(afterDelete.records.length,0)
      console.log('Versioned plan, personal water goal, reload, export, history, deletion and stale update OK')
    }
    assert.deepEqual(errors,[])
    await page.close()
    console.log('Lite passkey, D1, logout, login and export OK',width)
  }
} finally { await browser.close() }
