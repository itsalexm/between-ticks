"""Build a web archive for an address, leaving the source folder intact."""
import argparse
import html
import re
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZipFile, ZIP_STORED, ZIP_DEFLATED

def export(url, site, out):
    h = urlsplit(url)
    if (h.scheme!='https' or not h.hostname or h.username or h.password or h.query or h.fragment
        or not url.endswith('/') or re.search(r'''[\s<>"'\\\x00-\x1f]''',url)):
        raise ValueError('Use the complete public HTTPS directory address with a trailing slash.')
    if not site.is_dir() or out.suffix.lower()!='.zip':
        raise ValueError('Choose an existing site folder and a new ZIP filename.')
    picture = html.escape(url + 'share.jpg',quote=True)
    body = (site/'index.html').read_text(encoding='utf-8')
    body, count = re.subn(r'(<meta (?:property="og:image"|name="twitter:image") content=")[^"]+"',
                          lambda m:m[1]+picture+'"',body)
    if count!=2:
        raise ValueError('Expected the two social image tags in the included site.')
    names=['index.html','captions.vtt','credits.txt','opening.jpg','opening-p.jpg','share.jpg','strip-wide.jpg','strip-phone.jpg',
           'wide.mp4','phone.mp4','wide-lite.mp4','phone-lite.mp4']
    if 'const hasNarration=true' in body:
        names += ['captions-voice.vtt','wide-voice.mp4','phone-voice.mp4','wide-lite-voice.mp4','phone-lite-voice.mp4']
    for name in names:
        f = site/name
        if not f.is_file() or f.is_symlink() or f.resolve().parent!=site.resolve():
            raise ValueError('Missing or linked site asset '+name)
    with ZipFile(out,'x') as bundle:
        for name in names:
            if name=='index.html':
                bundle.writestr(name,body.encode('utf-8'),compress_type=ZIP_DEFLATED)
            else:
                bundle.write(site/name,name,compress_type=ZIP_STORED if name.endswith(('.jpg','.mp4')) else ZIP_DEFLATED)
    with ZipFile(out) as bundle:
        failed=bundle.testzip()
        if failed:
            raise ValueError('Failed to read '+failed)
    print('Site archive ready',out)

if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url')
    parser.add_argument('--site',type=Path,default=Path(__file__).resolve().parent/'site')
    parser.add_argument('--out',type=Path,default=Path('Between Ticks - Publish.zip'))
    a=parser.parse_args()
    try:
        export(a.url,a.site,a.out)
    except (ValueError,OSError) as error:
        parser.error(str(error))
