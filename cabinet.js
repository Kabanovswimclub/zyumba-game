const childrenPanel=document.querySelector('#children'),editor=document.querySelector('#editor');let editingChild=null,albumUrls=[],pendingAvatar=null,avatarPreviewUrl=null,avatarGeneration=0;
function showEditor(child=null){editingChild=child?.id||null;pendingAvatar=null;avatarGeneration++;if(avatarPreviewUrl)URL.revokeObjectURL(avatarPreviewUrl);const preview=document.querySelector('#avatar-preview');preview.avatarRequest=null;preview.textContent=child?.name?.slice(0,1)||'☺';if(child)showAvatar(preview,child.id);document.querySelector('#avatar-file').value='';document.querySelector('#child-birthday').max=moscowBirthdayDate();document.querySelector('#child-birthday').value=child?.birthDate||'';editor.hidden=false;document.querySelector('#editor-title').textContent=child?'Изменить профиль':'Новый профиль';document.querySelector('#child-name').value=child?.name||'';document.querySelector('#child-age').value=child?childAge(child):4;document.querySelector('#child-hand').value=child?.hand||'right';document.querySelector('#edit-status').textContent='';document.querySelector('#child-name').focus({preventScroll:true});updateBirthdayAge();editor.scrollIntoView({behavior:'auto',block:'start'})}
function renderFamily(){document.querySelector('#family-title').textContent=familyState.name;childrenPanel.replaceChildren();for(const child of familyState.children){const stats=childStats(child.id),card=document.createElement('article');card.className='child-card'+(child.id===activeChild.id?' selected':'');const avatar=document.createElement('div');avatar.className='child-avatar';avatar.textContent=child.name.slice(0,1).toUpperCase();showAvatar(avatar,child.id);const title=document.createElement('h2');title.textContent=child.name;const meta=document.createElement('p');meta.className='child-meta';const age=childAge(child);meta.textContent=age+((age%100>=11&&age%100<=14)?' лет':age%10===1?' год':[2,3,4].includes(age%10)?' года':' лет')+' · '+({right:'правая рука',left:'левая рука',both:'удобная рука ещё выбирается'}[child.hand]||'');const progress=document.createElement('p');progress.className='child-stats';progress.textContent='Чисток: '+stats.cleanings+' · Медалей: '+stats.medals+' · Угощений зверятам: '+stats.feedings;const actions=document.createElement('div');actions.className='actions';const play=document.createElement('button');play.className='primary';play.textContent='Играть';play.onclick=()=>{try{activateChild(child.id);location.href='./?v=22'}catch{document.querySelector('#family-status').textContent='Не удалось выбрать профиль. Проверь доступность сохранения в браузере.'}};const edit=document.createElement('button');edit.textContent='Изменить';edit.onclick=()=>showEditor(child);const album=document.createElement('button');album.textContent=child.id===activeChild.id?'Альбом открыт':'Альбом';album.onclick=()=>{try{activateChild(child.id);location.reload()}catch{document.querySelector('#family-status').textContent='Не удалось выбрать альбом.'}};actions.append(play,edit,album);const greeting=document.createElement('p');greeting.className='birthday-note';greeting.textContent=birthdayMessage(child);greeting.hidden=!greeting.textContent;card.append(avatar,title,meta,greeting,progress,actions);childrenPanel.append(card)}}
const albumViewer=document.querySelector('#album-viewer'),viewerScroll=document.querySelector('#viewer-scroll'),
 viewerCount=document.querySelector('#viewer-count'),viewerPrev=document.querySelector('#viewer-prev'),
 viewerNext=document.querySelector('#viewer-next');
let albumItems=[],viewerIndex=0,viewerOpener=null,viewerFrame=0,viewerHeight=0,resizeFrame=0;
function setViewerIndex(index){
 viewerIndex=index;
 viewerCount.textContent=(index+1)+' / '+albumItems.length;
 viewerPrev.disabled=index===0;
 viewerNext.disabled=index>=albumItems.length-1;
}
function jumpToPhoto(index,animate=false){
 const slide=viewerScroll.children[index];
 if(!slide)return;
 viewerScroll.scrollTo({top:slide.offsetTop,behavior:animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
 if(!animate)setViewerIndex(index);
}
function openAlbumViewer(index,opener){
 viewerOpener=opener;
 viewerScroll.replaceChildren(...albumItems.map(({url,date},i)=>{
  const slide=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption');
  slide.className='viewer-slide';
  img.src=url;img.alt='Улыбка: '+activeChild.name;img.draggable=false;
  img.loading=Math.abs(index-i)<=1?'eager':'lazy';img.decoding='async';
  caption.textContent=date;slide.append(img,caption);return slide;
 }));
 albumViewer.showModal();
 viewerHeight=viewerScroll.clientHeight;
 jumpToPhoto(index);
}
viewerScroll.addEventListener('scroll',()=>{
 if(viewerFrame||!albumViewer.open)return;
 viewerFrame=requestAnimationFrame(()=>{
  viewerFrame=0;
  if(resizeFrame||viewerScroll.clientHeight!==viewerHeight)return; // Let the resize observer keep the current photo on rotation.
  const index=Math.min(albumItems.length-1,Math.max(0,Math.round(viewerScroll.scrollTop/(viewerHeight||1))));
  if(albumViewer.open&&index!==viewerIndex)setViewerIndex(index);
 });
},{passive:true});
new ResizeObserver(()=>{
 const height=viewerScroll.clientHeight;
 if(albumViewer.open&&height&&height!==viewerHeight){
  const index=viewerIndex;
  viewerHeight=height;viewerScroll.style.scrollSnapType='none';
  cancelAnimationFrame(resizeFrame);
  resizeFrame=requestAnimationFrame(()=>{
   jumpToPhoto(index);
   resizeFrame=requestAnimationFrame(()=>{
    viewerScroll.style.scrollSnapType='';resizeFrame=0;
   });
  });
 }
}).observe(viewerScroll);
viewerPrev.onclick=()=>jumpToPhoto(viewerIndex-1,true);
viewerNext.onclick=()=>jumpToPhoto(viewerIndex+1,true);
document.querySelector('#viewer-close').onclick=()=>albumViewer.close();
albumViewer.addEventListener('keydown',event=>{
 const direction={ArrowUp:-1,ArrowDown:1,PageUp:-1,PageDown:1}[event.key];
 if(direction){event.preventDefault();jumpToPhoto(viewerIndex+direction,true)}
});
albumViewer.addEventListener('close',()=>{
 cancelAnimationFrame(viewerFrame);cancelAnimationFrame(resizeFrame);viewerFrame=resizeFrame=0;
 viewerScroll.style.scrollSnapType='';viewerScroll.replaceChildren();
 viewerOpener?.focus({preventScroll:true});viewerOpener=null;
});
async function renderAlbum(){
 for(const url of albumUrls)URL.revokeObjectURL(url);
 albumUrls=[];albumItems=[];
 const grid=document.querySelector('#album-grid');grid.replaceChildren();
 document.querySelector('#album-title').textContent='Улыбки · '+activeChild.name;
 try{
  const photos=await listPhotos(activeChild.id);
  document.querySelector('#album-status').textContent=photos.length?'Нажми на фото и листай альбом вверх или вниз.':'Пока нет фотографий. Первая улыбка появится после сохранения снимка.';
  for(const [index,photo] of photos.entries()){
   const url=URL.createObjectURL(photo.blob);
   const date=new Date(photo.created).toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long',year:'numeric'});
   albumUrls.push(url);albumItems.push({url,date});
   const figure=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption'),
    download=document.createElement('a'),view=document.createElement('button');
   img.src=url;img.alt='Улыбка: '+activeChild.name;img.loading='lazy';caption.textContent=date;
   download.href=url;download.download='zyumba-smile-'+photo.id+'.jpg';download.textContent='Скачать';
   view.type='button';view.className='album-photo';view.setAttribute('aria-label','Открыть фото от '+date);
   view.onclick=()=>openAlbumViewer(index,view);
   view.append(img);figure.append(view,caption,download);grid.append(figure);
  }
 }catch{
  document.querySelector('#album-status').textContent='Альбом сейчас недоступен. Проверь разрешение браузера на хранение данных.';
 }
}
document.querySelector('#add-child').onclick=()=>showEditor();document.querySelector('#cancel-edit').onclick=()=>{editor.hidden=true};document.querySelector('#child-form').onsubmit=async event=>{event.preventDefault();const submit=event.submitter;submit.disabled=true;try{const child=saveChild({birthDate:document.querySelector('#child-birthday').value,name:document.querySelector('#child-name').value,age:document.querySelector('#child-age').value,hand:document.querySelector('#child-hand').value},editingChild);if(pendingAvatar)await writeAvatar(child.id,pendingAvatar);location.reload()}catch(error){document.querySelector('#edit-status').textContent=error.message;submit.disabled=false}};renderFamily();renderAlbum();window.addEventListener('pagehide',event=>{if(!event.persisted)albumUrls.forEach(url=>URL.revokeObjectURL(url))});

if(!familyStorageReady)document.querySelector('#family-status').textContent='Браузер не разрешает сохранять профили. Разреши хранение данных перед созданием альбома.';

function updateBirthdayAge(){const date=document.querySelector('#child-birthday').value,input=document.querySelector('#child-age');input.readOnly=!!date;if(validBirthDate(date))input.value=childAge({birthDate:date})}
document.querySelector('#child-birthday').oninput=updateBirthdayAge;
document.querySelector('#choose-avatar').onclick=()=>document.querySelector('#avatar-file').click();
document.querySelector('#avatar-file').onchange=async event=>{const generation=++avatarGeneration;try{const blob=await chooseAvatarArea(event.target.files[0]);event.target.value='';if(!blob||generation!==avatarGeneration)return;pendingAvatar=blob;if(avatarPreviewUrl)URL.revokeObjectURL(avatarPreviewUrl);avatarPreviewUrl=URL.createObjectURL(blob);const img=document.createElement('img');img.src=avatarPreviewUrl;img.alt='Новое фото профиля';document.querySelector('#avatar-preview').avatarRequest=null;document.querySelector('#avatar-preview').replaceChildren(img);document.querySelector('#edit-status').textContent='Фото выбрано. Нажми «Сохранить профиль».'}catch(error){document.querySelector('#edit-status').textContent=error.message}};
