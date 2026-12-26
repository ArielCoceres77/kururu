from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
    g=b.new_page(viewport={'width':512,'height':512},device_scale_factor=3);g.add_init_script('window.__stop=1');g.route('http*://**',lambda r:r.abort());g.goto('file://'+__import__('os').path.abspath('../index.html')+'');g.wait_for_function('window.__k');g.wait_for_timeout(1500)
    g.add_style_tag(content='#top,#bot,#load,#sheet{display:none!important}')
    g.evaluate('''()=>{const w=__k.world;w.setSky(0,1,10);w.frog.wave=0;for(let i=0;i<8;i++)w.step(.03);w.ctl.minDistance=1;w.ctl.target.set(0,1.85,15.3);w.cam.position.set(.7,2.25,22.2);for(let i=0;i<3;i++)w.step(.01)}''')
    g.wait_for_timeout(300);g.screenshot(path='icono-512.png');b.close()
a=Image.open('icono-512.png').convert('RGB');k=a.width/512;a.crop([int(v*k) for v in (96,62,420,386)]).resize((512,512),3).save('icono-512.png');Image.open('icono-512.png').resize((192,192),3).save('icono-192.png')
