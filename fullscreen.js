// Request synchronously from a click; iPhone fallback keeps all game controls available.
const fullButton=document.querySelector('#full'),fullRoot=document.querySelector('main');
let expandedFallback=false;
function actualFullscreen(){return document.fullscreenElement||document.webkitFullscreenElement}
function renderFullscreen(){const active=!!actualFullscreen()||expandedFallback;fullButton.textContent=active?'Выйти из полного экрана ↙':'Во весь экран ↗';fullButton.setAttribute('aria-label',active?'Выйти из полного экрана':'Развернуть игру');fullButton.setAttribute('aria-pressed',String(active));document.body.classList.toggle('expanded-game',expandedFallback);document.body.classList.toggle('game-expanded',active)}
function fallbackFullscreen(){expandedFallback=true;renderFullscreen()}
function leaveExpandedGame(){expandedFallback=false;renderFullscreen();const exit=document.exitFullscreen||document.webkitExitFullscreen;if(actualFullscreen()&&exit)Promise.resolve(exit.call(document)).catch(()=>{})}
fullButton.addEventListener('click',()=>{if(actualFullscreen()||expandedFallback){leaveExpandedGame();return}const request=fullRoot.requestFullscreen||fullRoot.webkitRequestFullscreen;if(!request){fallbackFullscreen();return}try{Promise.resolve(request.call(fullRoot)).catch(fallbackFullscreen)}catch{fallbackFullscreen()}});
document.addEventListener('fullscreenchange',renderFullscreen);document.addEventListener('webkitfullscreenchange',renderFullscreen);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&expandedFallback)leaveExpandedGame()});
document.querySelector('#home-return').addEventListener('click',leaveExpandedGame);
renderFullscreen();
