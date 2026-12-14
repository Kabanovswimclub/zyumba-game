from playwright.sync_api import sync_playwright
from pathlib import Path
import json
out=Path("qa-v24");out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as p:
 for engine in ["chromium","webkit"]:
  try:
   browser=getattr(p,engine).launch(**({"executable_path":str(Path.home()/"AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe")} if engine=="chromium" else {}))
  except Exception as e:
   results.append({"engine":engine,"unavailable":str(e)});continue
  for w,h in [(844,390),(896,414)]:
   page=browser.new_page(viewport={"width":w,"height":h},device_scale_factor=1)
   errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
   page.add_init_script("Element.prototype.requestFullscreen=undefined;Element.prototype.webkitRequestFullscreen=undefined")
   page.goto("http://127.0.0.1:4196/")
   page.get_by_role("button",name="Чистить зубки",exact=True).click()
   page.locator("#page-curtain").wait_for(state="hidden")
   
   if not page.locator(".immersive-tools").is_visible():page.locator("#full").click()
   page.locator("#start-brushing").click()
   page.locator("#page-curtain").wait_for(state="hidden")
   page.wait_for_timeout(150)
   page.evaluate("running=false;pose(1000)")
   assert page.locator(".immersive-tools").is_visible()
   assert not page.locator("main > header").is_visible()
   hold=page.evaluate("hold")
   for frame,ms in [("open",1000),("mid",4*hold+3*3000+8*650+1500),("closed",4*(hold+3000)+8*650+1000)]:
    page.evaluate("ms=>{elapsed=ms;pose(ms)}",ms)
    page.wait_for_timeout(60)
    page.screenshot(path=str(out/f"{engine}-{w}-{frame}.png"))
    if frame=="closed":
     assert float(page.locator("#brush").evaluate("e=>getComputedStyle(e).opacity"))==0
     assert page.locator("#closed-jaws").count()==0
     assert float(page.locator(".jaw-layer-upper .mouth-teeth").evaluate("e=>getComputedStyle(e).opacity"))==1
     assert float(page.locator("#mouth-viewport .land").evaluate("e=>getComputedStyle(e).opacity"))==0
   # Seven frames of the same uninterrupted 3-second closing movement.
   for step in range(7):
    ms=4*hold+3*3000+8*650+step*500
    page.evaluate("ms=>{elapsed=ms;pose(ms)}",ms);page.wait_for_timeout(40)
    page.screenshot(path=str(out/f"{engine}-{w}-motion-{step}.png"))
    assert page.locator(".mouth-teeth").count()==2
    assert all("teeth.webp" in src for src in page.locator(".mouth-teeth").evaluate_all("els=>els.map(e=>e.src)"))
    assert page.locator("#closed-jaws").count()==0
   page.locator("#immersive-settings").click();assert page.locator("#controls").is_visible()
   page.keyboard.press("Escape");assert not page.locator("#controls").is_visible()
   page.set_viewport_size({"width":h,"height":w});page.wait_for_timeout(100)
   page.set_viewport_size({"width":w,"height":h});page.wait_for_timeout(100)
   page.locator("#immersive-exit").click();assert not page.locator(".immersive-tools").is_visible()
   assert page.evaluate("elapsed")>0
   page.evaluate("showScreen('finish')");assert page.locator("#done").is_visible()
   results.append({"engine":engine,"size":[w,h],"errors":errors,"passed":True})
   page.close()
  browser.close()
(out/"results.json").write_text(json.dumps(results,indent=2),encoding="utf-8")
print(json.dumps(results,indent=2))
