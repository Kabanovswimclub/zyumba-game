const viewport=document.querySelector('#mouth-viewport');
function fitMouth(){const scale=Math.min(stage.clientWidth/1672,stage.clientHeight/941);viewport.style.transform='translate(-50%,-50%) scale('+scale+')'}
new ResizeObserver(fitMouth).observe(stage);fitMouth();
const tools=document.createElement('div');tools.className='immersive-tools';tools.innerHTML='<button type="button" id="immersive-settings" aria-label="Настройки чистки" aria-expanded="false" aria-controls="controls">⚙</button><button type="button" id="immersive-exit" aria-label="Выйти из развёрнутого режима">×</button>';fullRoot.append(tools);
const settings=document.querySelector('#immersive-settings'),exit=document.querySelector('#immersive-exit'),controls=document.querySelector('#controls');
const panelClock=document.createElement('p');panelClock.className='panel-clock';controls.prepend(panelClock);
const back=document.createElement('button');back.textContent='К дорожке';back.addEventListener('click',()=>document.querySelector('#home-return').click());controls.append(back);
function closePanel(){if(document.body.classList.contains('cleaning-settings'))document.body.classList.remove('cleaning-settings');settings.setAttribute('aria-expanded','false')}
settings.addEventListener('click',()=>{const open=!document.body.classList.contains('cleaning-settings');document.body.classList.toggle('cleaning-settings',open);settings.setAttribute('aria-expanded',String(open));if(open)(play.hidden?sound:play).focus();else settings.focus()});
exit.addEventListener('click',()=>{closePanel();leaveExpandedGame();fullButton.focus()});
// Capture prevents Escape from closing fallback fullscreen when the panel alone is open.
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.body.classList.contains('cleaning-settings')){event.stopImmediatePropagation();closePanel();settings.focus()}if(event.key==='Tab'&&document.body.classList.contains('cleaning-settings')){const items=[settings,exit,...controls.querySelectorAll('button,input,select')].filter(el=>!el.hidden&&!el.disabled&&el.getClientRects().length);const i=items.indexOf(document.activeElement);if(event.shiftKey&&i===0){event.preventDefault();items.at(-1).focus()}else if(!event.shiftKey&&i===items.length-1){event.preventDefault();items[0].focus()}}},true);
function syncImmersive(){const active=document.body.classList.contains('game-expanded');if(document.body.classList.contains('immersive-cleaning')!==active)document.body.classList.toggle('immersive-cleaning',active);if(!active)closePanel();panelClock.textContent='Осталось: '+clock.textContent}
new MutationObserver(syncImmersive).observe(document.body,{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>{panelClock.textContent='Осталось: '+clock.textContent}).observe(clock,{childList:true,characterData:true,subtree:true});
syncImmersive();
