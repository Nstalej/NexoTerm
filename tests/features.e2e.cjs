const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const http=require('node:http');
const {_electron}=require('playwright-core');const {Client}=require('@modelcontextprotocol/sdk/client/index.js');const {StreamableHTTPClientTransport}=require('@modelcontextprotocol/sdk/client/streamableHttp.js');
const project=path.resolve(__dirname,'..');const artifacts=path.resolve(process.env.NEXOTERM_TEST_ARTIFACTS||path.join(project,'test-results'),'features');fs.mkdirSync(artifacts,{recursive:true});
const dataRoot=path.join(artifacts,'profile-'+Date.now());fs.mkdirSync(dataRoot,{recursive:true});
fs.writeFileSync(path.join(dataRoot,'settings.json'),JSON.stringify({provider:{kind:'compatible',baseUrl:'https://api.openai.com/v1',model:'GPT-6.2 Sol',shareContext:false},profiles:[],encryptedKey:''}));
let failure=true;const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn){for(let i=0;i<120;i++){if(await fn())return;await wait(200);}throw Error('Feature check timed out');}
const api=http.createServer(async(req,res)=>{
 if(req.method==='GET'){res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({data:[{id:'gpt-6.2-sol'},{id:'mock-model'}]}));return;}
 for await(const _part of req){}
 res.writeHead(failure?400:200,{'Content-Type':'application/json'}).end(JSON.stringify(failure?{error:{message:'Unknown model; test-only-credential must stay private'}}:{choices:[{message:{content:'Respuesta del proveedor simulado.'}}]}));
});
(async()=>{
 await new Promise(r=>api.listen(0,'127.0.0.1',r));let desktop,client,oldClipboard;
 try{
  const env={...process.env,NEXOTERM_TEST_DATA:dataRoot};delete env.ELECTRON_RUN_AS_NODE;
  desktop=await _electron.launch({executablePath:process.env.NEXOTERM_TEST_EXE||require('electron'),args:process.env.NEXOTERM_TEST_EXE?[]:[project],env,timeout:45000});
  const page=await desktop.firstWindow();page.setDefaultTimeout(20000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.waitForSelector('#connection-form');const init=await page.evaluate(()=>window.nexo.call('app:initial'));assert.equal(init.settings.provider.model,'gpt-6.2-sol');
  oldClipboard=await desktop.evaluate(({clipboard})=>clipboard.readText());
  await page.click('#local-welcome');await page.waitForSelector('.tab.active');
  const list=await page.evaluate(()=>window.nexo.call('session:history'));const id=list[0].id;const folder=path.join(dataRoot,'sessions',id);const snapshot=()=>JSON.parse(fs.readFileSync(path.join(folder,'session.json'),'utf8'));
  await page.evaluate(id=>{window.__featureTerminalOutput='';window.nexo.on('terminal:data',event=>{if(event.id===id)window.__featureTerminalOutput=(window.__featureTerminalOutput+event.data).slice(-100000);});},id);
  const pasted=marker=>page.waitForFunction(marker=>window.__featureTerminalOutput.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g,'').includes(marker),marker);
  const terminal=page.locator('.terminal-container:not([hidden]) .xterm-helper-textarea');await wait(2000);
  await terminal.focus();await page.keyboard.type("Write-Output 'FEATURES_READY'");await page.keyboard.press('Enter');await until(()=>snapshot().transcript.includes('\nFEATURES_READY\n'));
  await page.evaluate(()=>window.__featureTerminalOutput='');await desktop.evaluate(({clipboard})=>clipboard.writeText("Write-Output 'PASTE_BUTTON_OK'"));await page.click('#paste-terminal');await pasted('PASTE_BUTTON_OK');await page.keyboard.press('Enter');await until(()=>snapshot().transcript.includes('\nPASTE_BUTTON_OK\n'));
  await desktop.evaluate(({BrowserWindow},id)=>BrowserWindow.getAllWindows().find(w=>w.isVisible()).webContents.send('terminal:selectAll',{id}),id);
  await page.waitForSelector('.xterm-selection div');await desktop.evaluate(({clipboard})=>clipboard.writeText('COPY_TEST_SENTINEL'));await page.click('#copy-terminal');await until(()=>desktop.evaluate(async({clipboard})=>(await clipboard.readText()).includes('PASTE_BUTTON_OK')));
  await page.evaluate(()=>window.__featureTerminalOutput='');await desktop.evaluate(({clipboard})=>clipboard.writeText("Write-Output 'PASTE_KEY_OK'"));await terminal.focus();await page.keyboard.press('Control+Shift+V');await pasted('PASTE_KEY_OK');await page.keyboard.press('Enter');await until(()=>snapshot().transcript.includes('\nPASTE_KEY_OK\n'));
  await page.evaluate(()=>window.__featureTerminalOutput='');await desktop.evaluate(({clipboard})=>clipboard.writeText("Write-Output 'PASTE_MENU_OK'"));
  await desktop.evaluate(({Menu})=>{global.__originalNexoPopup=Menu.prototype.popup;Menu.prototype.popup=function(){this.items.find(item=>item.label==='Pegar').click();};});
  try{await page.locator('.terminal-container:not([hidden]) .xterm-screen').click({button:'right'});await pasted('PASTE_MENU_OK');await page.keyboard.press('Enter');await until(()=>snapshot().transcript.includes('\nPASTE_MENU_OK\n'));}
  finally{await desktop.evaluate(({Menu})=>{Menu.prototype.popup=global.__originalNexoPopup;delete global.__originalNexoPopup;});}
  await page.click('[data-panel="provider"]');await page.fill('#base-url',`http://127.0.0.1:${api.address().port}/v1`);await page.fill('#api-key','test-only-credential');await page.click('#load-models');await page.waitForFunction(()=>document.querySelectorAll('#provider-models option').length===2);
  await page.fill('#model','gpt-6.2-sol');await page.click('#provider-form button[type="submit"]');await page.fill('#chat-input','Prueba del error 400');await page.click('#send-chat');await page.waitForFunction(()=>document.getElementById('toast').textContent.includes('HTTP 400'));
  const error=await page.locator('#toast').textContent();assert.ok(error.includes('Unknown model'));assert.ok(!error.includes('test-only-credential'));
  failure=false;await page.fill('#chat-input','Prueba del proveedor corregido');await page.click('#send-chat');await page.waitForSelector('.message.assistant');
  await page.click('#session-menu-button');await page.click('[data-action="mcpWrite"]');await until(()=>page.locator('#terminal-status').textContent().then(t=>t.includes('lectura y escritura')));
  await page.click('#copy-mcp');await until(()=>desktop.evaluate(async({clipboard})=>(await clipboard.readText()).includes('"mcpServers"')));const config=JSON.parse(await desktop.evaluate(({clipboard})=>clipboard.readText())).mcpServers.nexoterm;
  client=new Client({name:'nexoterm-feature-test',version:'1.0.0'});await client.connect(new StreamableHTTPClientTransport(new URL(config.url),{requestInit:{headers:config.headers}}));
  const written=await client.callTool({name:'write_commands',arguments:{sessionId:id,commands:["Write-Output 'MCP_VISIBLE_ONE'","Write-Output 'MCP_VISIBLE_TWO'"]}});assert.ok(!written.isError);
  await until(()=>snapshot().transcript.includes('\nMCP_VISIBLE_TWO\n'));assert.equal(snapshot().commands.length,2);assert.ok(snapshot().transcript.includes('[MCP → terminal]'));
  await page.waitForFunction(()=>document.getElementById('command-log').textContent.includes('MCP_VISIBLE_TWO'));assert.ok((await page.locator('#command-log').textContent()).includes('MCP_VISIBLE_ONE'));
  await page.locator('.terminal-container:not([hidden]) .xterm-screen').click({position:{x:30,y:30}});await page.click('#capture-evidence');const evidence=await page.inputValue('#evidence-text');assert.ok(evidence.includes('MCP_VISIBLE_ONE')&&evidence.includes('MCP_VISIBLE_TWO')&&evidence.includes('[MCP → terminal]'));
  await page.selectOption('#evidence-status','verified');await page.selectOption('#evidence-language','powershell');await page.click('#save-evidence');await page.waitForSelector('.evidence-item');await page.click('#close-evidence');
  await page.click('#session-menu-button');await page.click('[data-action="pdf"]');const pdf=path.join(folder,'report.pdf');await until(()=>fs.existsSync(pdf)&&fs.statSync(pdf).size>1000);assert.ok(fs.readFileSync(path.join(folder,'report.md'),'utf8').includes('MCP_VISIBLE_TWO'));
  await page.screenshot({path:path.join(artifacts,'mcp-write-and-clipboard.png')});
  await page.click('#session-menu-button');await page.click('[data-action="mcpWrite"]');const denied=await client.callTool({name:'write_commands',arguments:{sessionId:id,commands:['SHOULD_NOT_RUN']}});assert.equal(denied.isError,true);assert.equal(snapshot().commands.length,2);
  await page.locator('.tab-close').click();await page.waitForSelector('#welcome',{state:'visible'});assert.equal(await page.locator('.tab').count(),0);assert.ok(snapshot().status.startsWith('closed'));assert.ok(snapshot().ended);assert.equal(await page.locator('#connection-form').isVisible(),false); // Provider panel stays selected.
  const afterClose=await client.callTool({name:'write_commands',arguments:{sessionId:id,commands:['SHOULD_NOT_RUN']}});assert.equal(afterClose.isError,true);
  await page.click('[data-panel="history"]');await page.waitForSelector('.history-item');await page.locator('.history-item').first().click();await page.waitForSelector('.tab.active');assert.equal((await page.locator('#terminal-status').textContent()).includes('MCP apagado'),true);
  assert.deepEqual(errors,[]);fs.copyFileSync(pdf,path.join(artifacts,'mcp-write-evidence.pdf'));
  fs.writeFileSync(path.join(artifacts,'result.json'),JSON.stringify({passed:true,checks:['OpenAI model ID migration','HTTP 400 safe diagnostic','model IDs from provider','clipboard buttons and keyboard','real MCP commands in a real PTY','commands in console, Markdown and PDF evidence','write permission revocation','close active tab terminates process','history preserved and MCP revoked'],consoleErrors:errors},null,2));
  console.log('PASS new features: API diagnostics, models, copy/paste, MCP write and evidence, active tab close and history.');
 }catch(error){console.error(error);if(desktop){try{await (await desktop.firstWindow()).screenshot({path:path.join(artifacts,'failure.png')});}catch{}}throw error;}
 finally{if(client)await client.close();if(desktop){try{if(oldClipboard!==undefined)await desktop.evaluate(({clipboard},value)=>clipboard.writeText(value),oldClipboard);await desktop.evaluate(({app})=>app.exit(0));}catch{}}api.closeAllConnections();await new Promise(r=>api.close(r));}
})().catch(()=>{process.exitCode=1;});
