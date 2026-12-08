import os, json, urllib.request, pathlib, xml.etree.ElementTree as ET, html
from collections import Counter
root=pathlib.Path("assets/cache")
root.mkdir(parents=True,exist_ok=True)
urls={"intro":"https://i0.wp.com/i.pinimg.com/originals/44/b0/cb/44b0cb40cb883cf1bca96d5cff555c58.gif","tools":"https://skillicons.dev/icons?i=python,cs,unity,js,html,css,git,linux,ps,ae,blender,figma,arduino&perline=7","stats":"https://github-readme-stats.vercel.app/api?username=tiosamu&show_icons=true&include_all_commits=true&theme=radical&hide_border=true","languages":"https://github-readme-stats.vercel.app/api/top-langs/?username=tiosamu&layout=compact&langs_count=8&theme=radical&hide_border=true","mask":"https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/a2f7c9d8-a913-4273-847f-705be41395df/da9hwjg-e85cd773-a5ad-4028-98fe-c3247b53d72d.gif?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiJcL2ZcL2EyZjdjOWQ4LWE5MTMtNDI3My04NDdmLTcwNWJlNDEzOTVkZlwvZGE5aHdqZy1lODVjZDc3My1hNWFkLTQwMjgtOThmZS1jMzI0N2I1M2Q3MmQuZ2lmIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.-8T_x0DHjbkJw-YPafHJNFK3u71_m3psWaVG2W6UdBc"}
def download(url):
    req=urllib.request.Request(url,headers={"User-Agent":"Samurai-profile-cache"})
    with urllib.request.urlopen(req,timeout=30) as r:
        return r.read(15000001)
for name,url in urls.items():
    if name in ("stats","languages"): continue
    try:
        data=download(url)
        ext="gif" if name in ("intro","mask") else "svg"
        if ext=="gif":
            assert data[:6] in (b"GIF87a",b"GIF89a") and len(data)<15000000
        else:
            assert ET.fromstring(data).tag.endswith("svg")
        (root/(name+"."+ext)).write_bytes(data)
    except Exception as e: print(name, str(e))
def api(path):
    req=urllib.request.Request("https://api.github.com"+path,headers={"Authorization":"Bearer "+os.environ["GH_TOKEN"],"User-Agent":"Samurai-profile","Accept":"application/vnd.github+json"})
    with urllib.request.urlopen(req,timeout=30) as r: return json.load(r)
def card(title,lines):
    rows="".join(f'<text x="20" y="{65+i*25}" fill="#e4d8f5" font-size="14">{html.escape(line)}</text>' for i,line in enumerate(lines))
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="350" height="165" viewBox="0 0 350 165"><rect width="350" height="165" rx="12" fill="#141321"/><g font-family="monospace"><text x="20" y="30" fill="#fe428e" font-size="17">{title}</text>{rows}</g></svg>'
try:
    user=api("/users/tiosamu")
    repos=[]
    for page in range(1,11):
        batch=api(f"/users/tiosamu/repos?per_page=100&page={page}")
        repos.extend(batch)
        if len(batch)<100: break
    repos=[r for r in repos if not r["fork"]]
    langs=Counter()
    for r in repos:
        for lang,size in api("/repos/"+r["full_name"]+"/languages").items(): langs[lang]+=size
    (root/"stats.svg").write_text(card("GitHub activity",[f"Public repositories: {user['public_repos']}",f"Followers: {user['followers']}",f"Stars (public repos): {sum(r['stargazers_count'] for r in repos)}"]),encoding="utf-8")
    total=sum(langs.values())
    (root/"languages.svg").write_text(card("Top languages",[f"{k}: {v/total:.1%}" for k,v in langs.most_common(4)] or ["No language data"]),encoding="utf-8")
except Exception as e: print("stats:",str(e))
# Switch only successfully cached assets to local paths; preserve original URLs in this script.
p=pathlib.Path("README.md")
s=p.read_text()
for name,url in urls.items():
    ext="gif" if name in ("intro","mask") else "svg"
    if (root/(name+"."+ext)).exists(): s=s.replace(url,"./assets/cache/"+name+"."+ext)
p.write_text(s)
