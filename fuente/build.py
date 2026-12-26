import subprocess,base64
subprocess.check_call('npx esbuild app.js --bundle --minify --format=iife --target=es2020 --charset=utf8 --outfile=b.js --log-level=warning',shell=True)
h=open('tpl.html').read();f=base64.b64encode(open('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2','rb').read()).decode()
open('../index.html','w').write(h.replace('%%FONT%%',f).replace('%%JS%%',open('b.js').read().replace('</script','<\\/script')))
