import subprocess, json, os, html, re
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
from datetime import datetime, timezone

def fetch(url, body=None):
    headers={'User-Agent':'cristian-profile'}
    if body:
        headers['Authorization']='Bearer '+os.environ['GH_TOKEN']
        headers['Content-Type']='application/json'
    with urlopen(Request(url, json.dumps(body).encode() if body else None, headers),timeout=20) as res:
        return json.load(res)

def articles():
    posts=fetch('https://dev.to/api/articles?username=cristia_montoyavillegas_&per_page=30')
    lines=[]
    for p in sorted(posts,key=lambda x:x['published_at'],reverse=True):
        u=p['url']
        if not re.fullmatch(r'https://dev\.to/cristia_montoyavillegas_/[a-zA-Z0-9_-]+',u): continue
        title=html.escape(' '.join(p['title'].split())).replace('[','&#91;').replace(']','&#93;')
        lines.append(f'- [{title}]({u})')
    if not lines: raise ValueError('No posts')
    return '\n'.join(lines[:5])

def stats():
    query='''query($login:String!){user(login:$login){repositories(privacy:PUBLIC,ownerAffiliations:[OWNER]){totalCount} contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}}}}'''
    user=fetch('https://api.github.com/graphql',{'query':query,'variables':{'login':os.environ['GITHUB_REPOSITORY_OWNER']}})['data']['user']
    cal=user['contributionsCollection']['contributionCalendar']
    today=datetime.now(timezone.utc).date().isoformat()
    days=[d for w in cal['weeks'] for d in w['contributionDays'] if d['date']<=today]
    if not days: raise ValueError('No calendar')
    try:
        subprocess.run(['node','.github/snake.cjs'],input=json.dumps(cal['weeks']),text=True,check=True,timeout=20)
    except Exception as exc:
        print(f'::warning::snake: {type(exc).__name__}')
    best=run=active=0
    for d in days:
        if d['contributionCount']:
            run+=1
            best=max(best,run)
            active+=1
        elif d['date']!=today: run=0
    return f"""Public repos | Contributions | Active days | Current streak | Best streak
:---:|:---:|:---:|:---:|:---:
**{user['repositories']['totalCount']}** | **{cal['totalContributions']}** | **{active}** | **{run} d** | **{best} d**

GitHub calendar · {days[0]['date']} → {days[-1]['date']} · UTC"""
def project_data():
    owner='jv4214331-del'
    repos=['focusflow-ai','hidroponia-backend']
    counts={}; recent=[]
    for repo in repos:
        base=f'https://api.github.com/repos/{owner}/{repo}'
        tree=fetch(base+'/git/trees/main?recursive=1')
        if tree.get('truncated'): raise ValueError('Partial tree')
        for item in tree['tree']:
            path=Path(item['path'])
            if item['type']!='blob' or set(path.parts)&{'.github','node_modules','dist','vendor','build'}: continue
            language={'.js':'JavaScript','.ps1':'PowerShell','.py':'Python','.dart':'Dart','.ts':'TypeScript','.cpp':'C++','.ino':'Arduino','.css':'CSS','.html':'HTML','.java':'Java','.sql':'SQL','.sh':'Shell'}.get(path.suffix.lower())
            if language:
                counts[language]=counts.get(language,0)+item['size']
        for row in fetch(base+'/commits?author='+owner+'&per_page=5'):
            date=row['commit']['author']['date'][:10]
            sha=row['sha']
            if re.fullmatch('[a-f0-9]{40}',sha):
                recent.append((date,repo,sha))
    if not recent or not sum(counts.values()): raise ValueError('Missing project data')
    recent.sort(key=lambda x:x[0],reverse=True)
    links=[f'- {date} · [{repo} · `{sha[:7]}`](https://github.com/{owner}/{repo}/commit/{sha})' for date,repo,sha in recent[:3]]
    colors=['#f7c779','#ab8af4','#6cd8ba','#94baff','#fd91af']
    graph='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 20"><clipPath id="bar"><rect width="920" height="20" rx="10"/></clipPath><g clip-path="url(#bar)">'
    labels=[];x=0
    for i,(name,size) in enumerate(sorted(counts.items(),key=lambda t:-t[1])):
        frac=size/sum(counts.values())
        graph+=f'<rect x="{x:.3f}" width="{920*frac:.3f}" height="20" fill="{colors[i%5]}"/>'
        labels.append(f'**{name}** {frac:.1%}')
        x+=920*frac
    Path('assets/languages.svg').write_text(graph+'</g></svg>')
    return '![Source bytes by language](assets/languages.svg)\n\n'+' · '.join(labels)+'\n\nSource bytes by file extension · Two featured projects, not a skill rating.\n\n### Recent commits · Cambios recientes\n\n'+'\n'.join(links)

def refresh():
    path=Path('README.md')
    md=path.read_text()
    jobs={'projects':project_data,'posts':articles,'stats':stats}
    jobs['snake']=lambda:'![Frost Trail · GitHub contributions](assets/snake.svg)' if Path('assets/snake.svg').is_file() else ''
    for key,fn in jobs.items():
        try:
            val=fn()
            start,end=f'<!-- {key}:start -->',f'<!-- {key}:end -->'
            md=md.split(start,1)[0]+start+'\n'+val+'\n'+end+md.split(end,1)[1]
        except Exception as exc:
            print(f'::warning::{key}: {type(exc).__name__}, keeping previous section')
    path.write_text(md)
if __name__=='__main__': refresh()
