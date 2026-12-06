import json,re,os
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'src')+'/'
def strip(code):
    code=re.sub(r'^import [^\n]*\n','',code,flags=re.M)
    return re.sub(r'(^|[;\s])export (?=(const|let|function|async function)\b)',r'\1',code,flags=re.M)
seed=open(S+'seed.json').read()
core=open(S+'core.mjs').read().replace("import SEED from './seed.json';",'const SEED='+seed+';')
out=['// PrintForge Studio — assistente comercial (Cloudflare Worker, arquivo único).',
     '// Gerado a partir de src/. Bindings: DB (D1), BUCKET (R2). Segredos: PANEL_PASSWORD, META_ACCESS_TOKEN, META_APP_SECRET, META_VERIFY_TOKEN. Cron: * * * * *',
     strip(core),strip(open(S+'mp4.mjs').read()),strip(open(S+'png.mjs').read()),
     'const PANEL='+json.dumps(open(S+'panel.html').read(),ensure_ascii=False)+';',
     'const LOGIN='+json.dumps(open(S+'login.html').read(),ensure_ascii=False)+';',
     strip(open(S+'worker.mjs').read())]
code='\n'.join(out)
code=code.replace('\u2028','\\u2028').replace('\u2029','\\u2029')
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'dist','worker.js'),'w').write(code)
print(len(code))
