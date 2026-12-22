from pathlib import Path
import re,base64,json,html
import os,sys
sys.dont_write_bytecode=True
from art import render
toolroot=Path(__file__).resolve().parent
os.chdir(toolroot)
from html import escape as esc
out=Path("..")
BASE="https://roomplantlab.github.io/roomplantlab-web/"
load=lambda s:Path(s).read_text(encoding='utf-8-sig')
dump=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
put=lambda name,text:(out/name).write_text(text,encoding='utf-8')
cat=json.loads(load('catalog.json'));plants=cat["plants"];issues=cat["issues"];book=json.loads(load('book.json'))
keys=['growth','yellow','rootbound','repotting']
storytitles=['작은 몬스테라에 첫 찢잎이 나기까지','잎 끝이 노랗고 흙이 금방 말라요','화분을 빙빙 감싼 뿌리를 발견했어요','상토·펄라이트·난석으로 분갈이하기']
nav={'index':'홈','catalog':'식물 도감','guide':'증상 가이드','book':'무료 전자책','lab':'연구소','community':'커뮤니티'}
route=lambda key: ('garden.html#'+key if key in ['community','plants','diagnose'] else key+'.html')
def icon(name):
 s=icons[name]
 return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+s.split('>\n',2)[-1] if False else '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+s.split('<svg',1)[1].split('>',1)[1].strip()
icons=json.loads(load("icons.json"))
right=icon('chevron-right')
credits=json.loads(load("credits.json"))
def credit(k):
 if k not in credits:return ""
 title,url,artist,license,license_url=credits[k]
 lic=f'<a href="{esc(license_url)}" target="_blank" rel="noopener noreferrer">{esc(license)}</a>' if license_url else esc(license)
 return f'<small class="credit">사진 · {esc(artist)} · <a href="{esc(url)}" target="_blank" rel="noopener noreferrer" title="{esc(title)}">Wikimedia Commons 원본</a> · {lic}<br>크기 조정 및 WebP 변환 · 목록에서 일부 잘림</small>'
def photo(i):
 if plants[i]['id'] in credits:return 'assets/photos/'+plants[i]['id']+'.webp'
 return 'assets/type-'+plants[i]['kind']+'.svg' if 'kind' in plants[i] else 'assets/plant-'+str(i)+'.webp'
def scene(i):return 'assets/story-'+str(i)+'.webp'
def photoel(src,alt):return f'<img src="{src}" alt="{esc(alt)}" loading="lazy" decoding="async">'
def link(key,label,cl=''):return f'<a href="{route(key)}" class="{cl}">{label}</a>'
def more(key,label="전체 보기"):return link(key,label+right,'see')
def line(title,action=''):return f'<div class="heading"><h2>{title}</h2>{action}</div>'
def heading(title,desc):return f'<div class="page-title"><h1>{title}</h1><p>{desc}</p></div>'
def crumb(key,label):return f'<nav class="crumb" aria-label="현재 위치">{link("index","홈")}{right}{link(key,nav[key])}{right}<span>{label}</span></nav>'
def mark(k):return f'<button class="mark" aria-label="책갈피 저장" title="책갈피 저장" aria-pressed="false" data-mark="{k}">{icon("bookmark")}</button>'
def cite(url):return f'<a class="ref" target="_blank" rel="noopener noreferrer" href="{esc(url)}">참고 자료 · {url.split("/")[2]} {icon("arrow-up-right")}</a>'
def rows(name):
 for raw in load(name+'.psv').splitlines():
  if not raw.strip():continue
  if any(c in raw for c in '<>&"'):raise ValueError(raw)
  r=raw.split('|')
  if not re.fullmatch('[a-z0-9-]+',r[0]):raise ValueError(raw)
  yield r
profiles={
'T':('관엽','밝은 간접광','겉흙이 마르면','잎 뒤와 줄기 마디를 살피고 먼지가 쌓이면 부드럽게 털어 주세요.','yellow'),
'S':('반그늘 적응','간접광 또는 밝은 반그늘','위쪽 흙이 마르면','어두운 곳에서는 흙이 더 천천히 마르므로 관수 전 화분 무게도 비교하세요.','stretch'),
'B':('밝은 창가','아침 햇빛이 드는 밝은 창가','겉흙이 마르면','갑자기 강한 햇빛을 받지 않도록 창에 가까워지는 거리를 조금씩 줄여요.','bleach'),
'H':('햇빛 선호','일조량이 풍부한 창가나 야외','표면이 마르기 시작하면 속흙 확인','볕이 부족하면 실내 재배가 어려워요. 야외에 옮길 때는 기온과 일조량을 고려하세요.','stretch'),
'M':('습도 선호','직사광을 피한 밝은 곳','표면이 마르기 시작할 때','흙은 약간 촉촉하게 유지하되 물에 잠기지 않게 해요. 에어컨과 히터 바람을 피하세요.','brown'),
'V':('덩굴','밝은 간접광','겉흙이 마르면','잎자루가 눌리지 않게 줄기를 유도하고, 늘어뜨릴 경우 화분이 기울지 않도록 고정하세요.','small'),
'P':('건조에 적응','밝은 간접광','흙이 상당 부분 마른 뒤','배수되는 화분을 사용하고 서늘해지면 속흙 수분을 더 꼼꼼히 확인해요.','wet'),
'D':('건조 선호','햇빛이 잘 드는 곳에 점진적으로 적응','흙 안쪽까지 마른 뒤 생장 상태 확인','입자가 굵고 배수가 빠른 배지를 사용하세요. 저온 휴식기에는 관수를 줄여요.','base'),
'F':('꽃과 포엽','밝은 간접광','겉흙이 마르기 시작할 때','꽃이나 포엽이 시들 때에는 자연스러운 개화 종료인지 새잎 상태와 함께 비교하세요.','fade'),
'E':('착생식물','통풍되는 밝은 간접광','바크나 수태가 거의 마르면','뿌리 주변으로 공기가 통하는 배지를 쓰고, 물을 흠뻑 준 뒤 충분히 배수하세요.','rot'),
'R':('지중해 허브','직사광이 충분한 통풍 좋은 곳','흙 윗부분이 충분히 마르면','빽빽한 가지 안쪽까지 공기가 통하게 하고 물받이에 물을 남기지 마세요.','wet')}
groups={
'잎':('새로 나온 잎에도 같은 변화가 있나요','새잎 앞뒤를 확대해 벌레나 상처를 찾아보세요.','오래된 잎의 위치와 개수를 적어 두세요.','잎을 한꺼번에 제거하지 마세요.','변한 잎의 수와 손상 범위를 같은 각도에서 비교하세요.'),
'성장':('최근 빛이 드는 시간이 줄었나요','일조 시간을 기록하고 식물별 적정 밝기를 확인하세요.','최근 분갈이나 뿌리 손상도 확인해 보세요.','생장을 재촉해 비료 농도를 높이지 마세요.','다음 새잎이 나오는 위치와 마디 길이를 기록하세요.'),
'뿌리·흙':('배지 안쪽이 평소보다 오래 젖어 있나요','추가 관수는 미루고 공기가 통하는지 살펴보세요.','화분 무게와 뿌리 주변 수분을 물 주기 전후로 비교하세요.','확인하려고 매일 뿌리를 꺼내지 마세요.','물 준 날짜와 배지가 마르는 시간을 기록하세요.'),
'해충·병':('옆 화분에서도 비슷한 흔적이 보이나요','접촉한 식물을 함께 살피고 관리 도구를 따로 쓰세요.','의심되는 화분을 떨어뜨리고 잎 뒷면을 확대해 보세요.','종류를 확인하기 전 임의로 약제를 섞어 쓰지 마세요.','같은 잎과 새순에 남는 흔적을 며칠 간격으로 비교하세요.'),
'꽃':('밤에도 조명이나 난방에 계속 노출되나요','품종에 맞는 밤 길이와 온도 조건을 확인하세요.','개화기와 휴식기를 확인하고 관수 변화를 기록하세요.','개화 촉진제를 무작정 추가하지 마세요.','남은 봉오리 수와 새 꽃이 피는 날짜를 기록하세요.')}
for a in issues:a['group']='기본 점검'
for id,name,g,q,y,n in rows('issues'):
 q2,y2,n2,avoid,watch=groups[g]
 q3,y3,n3=('새로운 부위로 빠르게 번지고 있나요','변화 전후 사진을 남기고 병해충 의심 시 격리한 뒤 원예 상담을 받으세요.','조건을 한 번에 하나씩만 바꾸고 변화가 멈추는지 살펴보세요.')
 if g=='성장' or g=='꽃' or id in ['dry','wet','pool','runoff','shock','smell','orchidroot']:
  q3,y3,n3='최근 분갈이 또는 화분 위치 변경이 있었나요','변경 날짜와 증상이 시작된 날을 비교하고 추가 이동은 줄이세요.','같은 계절의 이전 사진과 물 주기 기록을 비교해 보세요.'
 checks=[dict(question=u+'?',yes=v,no=w) for u,v,w in [(q,y+'.',n+'.'),(q2,y2,n2),(q3,y3,n3)]]
 issues.append(dict(id=id,name=name,group=g,summary=g+' 점검 · '+q+'? 해당된다면 '+y+'.',checks=checks,avoid=avoid,watch=watch,source='https://extension.umd.edu/resource/diagnose-indoor-plant-problems'))
plants[0]["alias"]="델리시오사 · Swiss cheese plant"
plants[6].update(name='나비란',alias='접란 · 접란초 · 거미식물 · 클로로피텀 · 스파이더 플랜트 · Spider plant')
for p in plants:p.update(shade=p['id'] in ['snake','zz','pothos','peace','palm'],dry=p['id'] in ['snake','zz'])
for id,name,latin,alias,t,tip in rows('plants'):
 label,light,water,care,issue=profiles[t]
 plants.append(dict(id=id,name=name,latin=latin,alias=alias,tip=tip,light=light,water=water,level='쉬움' if t in 'SV' else '세심한 관리' if t in 'MERH' else '보통',shade=t=='S',dry=t in 'DP',kind=t,care=[dict(title=label+' 관리',text=care),dict(title='물 주기 전',text=water+' — 날짜를 고정하기보다 뿌리 주변의 습기와 화분 무게를 함께 살펴보세요.'),dict(title='변화 확인',text='처음 자리에서 잎과 줄기를 찍어 두고 다음 성장기에 새잎 크기와 색을 비교하세요.')],issues=[issue,'pests','roots'],source=''))
for items in [plants,issues]:
 assert len(set(i['id'] for i in items))==len(items)==len(set(i['name'] for i in items))

def plantcard(i):
 p=plants[i];k='plant-'+p['id']
 badge=('<span class="typebadge">'+profiles[p["kind"]][0]+'</span>') if "kind" in p else ""
 return f"""<article class="tile" data-spec="{p['id']}"><a href="{k}.html"><div class="crop">{photoel(photo(i),p['name'] if p['id'] in credits or not badge else '')}{badge}</div><h3>{p['name']}</h3><p lang="en">{p['latin']}</p></a>{mark(k)}</article>"""
def plantgrid(ids):return '<div class="tiles">'+''.join(plantcard(i) for i in ids)+'</div>'
symbols=['leaf','sun','droplets','shovel','bug','sprout']
def issuegrid(ids):
 s=''
 for i in ids:
  a=issues[i];s+=link('guide-'+a["id"],f'<i class="tone t{i%6}">{icon(symbols[i%6])}</i><b>{a["name"]}</b>{right}','sym')
 return '<div class="symgrid">'+s+'</div>'
def storygrid(ids):
 s=''
 for i in ids:
  k='story-'+keys[i];s+=f"""<article class="tile labtile"><a href="{k}.html"><div class="crop">{photoel(scene(i),storytitles[i]+' 예시')}</div><span class="seq">몬스테라 {i+1}편</span><h3>{storytitles[i]}</h3></a><div data-links="{keys[i]}"></div></article>"""
 return '<div class="tiles">'+s+'</div>'
def searchbar():return f'''<form role="search" class="qbar"><input type="search" autocomplete="off" aria-label="식물과 증상 통합 검색" placeholder="식물 이름, 별칭 또는 증상 검색"><button aria-label="검색" type="submit">{icon("search")}</button></form>'''
def bookbanner():
 return f'''<div class="bookbanner"><div><span class="subblue">무료 전자책</span><h2>첫 화분을 들인 날부터</h2><p>빛을 고르는 법부터 분갈이까지, 처음 식물을 키우는 분을 위한 다섯 가지 수업.</p>{link('book','전자책 읽기 '+icon('arrow-right'),'btn primary')}</div><div class="bookart"><span>roomplantlab</span><strong>첫 화분을<br>들인 날부터</strong></div></div>'''
def suggest():return f'<div class="suggest"><b>추천 검색</b>'+''.join(f'<button data-query="{x}">{x}</button>' for x in ['몬스테라','잎 변색','분갈이'])+'</div>'
home=f'''<section class="mast"><div><h1>우리 집 식물,<br>무엇이 궁금하세요?</h1>{searchbar()}{suggest()}</div></section>
<section class="block">{line('식물 도감',more('catalog'))}{plantgrid(range(4))}</section>
<section class="block">{line('증상별 해결 가이드',more('guide'))}{issuegrid(range(6))}</section>
<section class="block">{bookbanner()}</section>
<section class="block">{line('몬스테라 성장 연구소',more('lab'))}{storygrid(range(4))}</section>'''
pages={}; entries=[]
def add(key,parent,title,desc,body,img='assets/hero.webp',tags='',typ='WebPage'):
 pages[key]=dict(key=key,parent=parent,title=title,desc=desc,body=body,img=img,typ=typ)
 if key!=parent and key!='garden':entries.append(dict(key=key,group=nav[parent],title=title,img=img,text=tags+' '+desc))
add('index','index','식물 도감과 증상별 관리 가이드','우리 집 식물에 맞는 관리 방법을 찾아보세요. 식물 도감과 증상별 가이드, 초보 식집사 무료 전자책, 몬스테라의 2년 성장 기록을 한곳에 모았습니다.',home)
filters=['전체','초보자 추천','반그늘에 강한 식물','물 주기가 뜸해도 괜찮은 식물']
fbuttons=''.join(f'<button class="chip" aria-pressed="{str(i==0).lower()}" data-cat="{i}">{x}</button>' for i,x in enumerate(filters))
catalog=heading('식물 도감','이름과 별칭으로 검색해 보세요. 카드의 라벨은 관리 유형입니다. 사진 출처와 이용 조건은 각 식물의 상세 화면에서 확인하세요.')+f'<div class="filterbar">{fbuttons}</div><div id="catalog-search">{searchbar()}</div><p class="counter" id="plant-total" aria-live="polite">전체 {len(plants)}종</p>'+plantgrid(range(len(plants)))
add('catalog','catalog','실내 식물 도감',f'식물 {len(plants)}종의 이름과 별칭, 학명, 빛, 물 주기, 관리 난이도를 확인하세요.',catalog,photo(0),typ='CollectionPage')
for i,p in enumerate(plants):
 k='plant-'+p['id']
 note=p['name']+' 사진' if p['id'] in credits else '관리 유형 일러스트 · '+profiles[p['kind']][0] if 'kind' in p else p['name']+' 예시'
 body=crumb('catalog' ,p['name'])+f'''<div class="split"><div class="detail-photo">{photoel(photo(i),note)}{mark(k)}</div><div class="summary"><h1>{p["name"]}</h1><p class="latin" lang="en">{p["latin"]}</p><p class="aliases">다른 이름 · {p["alias"]}</p>{credit(p['id']) or ('<small>'+note+'</small>' if 'kind' in p else '')}<p>{p["tip"]}</p>
 <dl><dt>{icon("sun")}빛</dt><dd>{p['light']}</dd><dt>{icon("droplets")}물 주기</dt><dd>{p['water']}</dd><dt>{icon("sprout")}관리 난이도</dt><dd>{p['level']}</dd></dl>
 <button class="btn primary" data-register="{p["id"]}">{icon("plus")} 내 식물로 등록</button></div></div>'''
 body+='<section class="block">'+line('이렇게 키워보세요')+'<div class="tips">'+''.join(f'<div><h3>{c["title"]}</h3><p>{c["text"]}</p></div>' for c in p['care'])+'</div>'+(cite(p['source']) if p['source'] else '')+'</section>'
 body+='<section class="block">'+line('함께 살펴볼 증상',more('guide'))+issuegrid([next(j for j,q in enumerate(issues) if q["id"]==x) for x in p['issues']])+'</section>'
 if i==0:body+='<section class="block">'+line('직접 키운 몬스테라 이야기',more('lab'))+storygrid(range(4))+'</section>'
 add(k,'catalog',p['name']+(' (접란)' if p['id']=='spider' else '')+' 키우기',p['latin']+' · '+p['tip']+' 물 주기와 빛, 키우기 요령을 확인하세요.',body,photo(i),p['alias']+' '+p['water']+' '+p['light']+' 물주기 '+p['level']+' '+' '.join(c['title'] for c in p['care']),'Article')
guide=heading('증상별 해결 가이드','눈에 띄는 증상을 고르고 세 가지 질문에 답해 보세요. 답에 따라 먼저 확인할 곳을 알려드려요.')+searchbar()+f'<p class="counter">전체 {len(issues)}개 · 증상에 따른 자가 점검용입니다.</p>'
for g in ['기본 점검',*groups]:
 guide+='<section class="block">'+line(g)+issuegrid([j for j,x in enumerate(issues) if x['group']==g])+'</section>' 
guide+='<section class="block">'+line('사진으로 변화 살펴보기')+'<div class="tips"><div><h3>한 화면에 담기</h3><p>밝은 곳에서 잎과 줄기, 화분과 흙 표면이 함께 보이게 찍어 주세요. 앨범에서도 전체 모습이 나온 사진을 골라주세요.</p></div><div><h3>같은 자리에서 찍기</h3><p>첫 사진과 비슷한 각도와 거리에서 촬영하면 그동안 새로 생긴 변화를 비교하기 쉬워요.</p></div><div><h3>사진에 안 보이는 것도 남기기</h3><p>속흙의 수분, 마지막으로 물을 준 날, 화분을 옮긴 시점을 메모해 두세요.</p></div></div><div class="tail">'+link('diagnose',icon('camera')+' 사진 기록하기','btn primary')+'</div></section>'
add('guide','guide','증상별 해결 가이드','잎 변색, 처짐, 뿌리, 해충, 생장 문제를 확인하고 다음 행동을 정해 보세요.',guide,scene(1),typ='CollectionPage')
tags=['황변 노란잎 누렇게 변색 노랗게 물부족 과습 영양','갈변 마름 잎 변색 갈색 타요 건조','처짐 물 부족 시들어요 과습 축','분갈이 뿌리 배수구 흙 마름','병해충 진딧물 응애 깍지벌레','새잎 신엽 성장 빛 채광']
for i,a in enumerate(issues):
 k='guide-'+a['id']
 body=crumb('guide',a['name'])+f'''<article class="read"><div class="reader-head"><i class="tone t{i%6}">{icon(symbols[i%6])}</i>{mark(k)}</div>
 <h1>{a['name']}</h1><p class="lead">{a['summary']}</p><div class="progress"><span data-done-count>0 / 3 확인</span><progress max="3" value="0"></progress></div>'''
 for j,c in enumerate(a['checks']):
  body+=f'''<fieldset class="question"><legend>{j+1}. {c['question']}</legend><div class="choices"><button data-answer="yes" aria-pressed="false">예</button><button data-answer="no" aria-pressed="false">아니요</button><button data-answer="unknown" aria-pressed="false">모르겠어요</button></div><div aria-live="polite"><p hidden data-response="yes">{c['yes']}</p><p hidden data-response="no">{c['no']}</p><p hidden data-response="unknown">이 부분은 판단을 보류할게요. 다음에 관찰할 때 다시 확인해 주세요.</p></div></fieldset>'''
 body+=f'''<div class="notice warn"><strong>잠깐, 주의해 주세요</strong><p>{a["avoid"]}</p></div><h2>다음에 살펴볼 변화</h2><p>{a["watch"]}</p>
 <div class="tail">{link('diagnose',icon('camera')+' 사진으로 기록하기','btn primary')}<button data-reset-check class="btn outline">다시 확인하기</button></div>{cite(a["source"])}</article>'''
 if i<6:body+='<section class="block">'+line("이어서 읽기")+f'<div class="twolinks">{link("chapter-"+book[[2,1,1,3,2,0][i%6]]["id"],book[[2,1,1,3,2,0][i%6]]["title"]+right,"sym")}{link("story-"+keys[[1,1,1,2,1,0][i%6]],storytitles[[1,1,1,2,1,0][i%6]]+right,"sym")}</div></section>'
 add(k,'guide',a['name'],a['summary'],body,[scene(1),scene(1),photo(4),scene(2),photo(1),scene(0)][i] if i<6 else 'assets/hero.webp',(tags[i] if i<6 else a['group']+' '+a['checks'][0]['no'])+' '+' '.join(c['question'] for c in a["checks"]),'Article')
logo=link('index',icon('sprout')+'roomplant<span>lab</span>','brand')
def top(active):
 return f'''<a class="skip" href="#main">본문 바로가기</a><header><div class="bar">{logo}<nav class="menu" aria-label="주 메뉴">'''+''.join(f'<a data-view="{k}" href="{route(k)}" '+('aria-current="page"' if k==active else '')+'>'+v+'</a>' for k,v in nav.items())+f'''</nav><div class="tools"><button aria-label="통합 검색" data-search>{icon("search")}</button><button aria-label="책갈피 모아보기" data-saved>{icon("bookmark")}</button><a data-view="plants" class="my" href="{route("plants")}">{icon("sprout")} 내 식물</a></div></div></header>'''
foot=f'''<footer class="foot"><div><b>roomplantlab</b><div class="button-row"><a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/roomplantlab/">Instagram</a><a data-channel target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/@room_plant_lab">YouTube</a><button data-media>영상 링크 설정</button><button data-privacy>데이터 안내</button></div></div><p>© 2026 roomplantlab · 식물 사진은 이해를 돕기 위한 AI 생성 예시입니다.</p></footer>
<dialog id="lookup" aria-labelledby="lookup-title"><div class="dialog-title"><h2 id="lookup-title">통합 검색</h2><button data-dismiss class="close" aria-label="닫기">×</button></div><div class="query-area">{searchbar()}{suggest()}</div><div id="found" aria-live="polite"></div></dialog>
<dialog id="privacy"><div class="dialog-title"><h2>데이터 안내</h2><button data-dismiss class="close" aria-label="닫기">×</button></div>
<p>이 테스트 버전의 내 식물, 사진, 일정, 책갈피와 커뮤니티 글은 현재 기기의 브라우저에 저장됩니다. 다른 기기와 동기화되지 않으며, 브라우저 데이터를 지우면 사라질 수 있어요.</p>
<p>기본 사진 기록은 외부에 전송하지 않습니다. 별도로 AI 분석을 설정하고 사용할 때만 선택한 사진을 연결한 Worker와 Google Gemini로 보냅니다. 무료 API 입력은 서비스 개선에 쓰일 수 있으니 개인 정보가 담긴 사진은 피하세요.</p><p>외부 링크는 선택한 서비스에서 열립니다. 가이드는 일반적인 관리 참고용이며 실제 환경에 따라 다를 수 있습니다.</p><button class="btn outline" data-reset-reading>책갈피와 독서 기록 삭제</button></dialog>
<dialog id="films"><div class="dialog-title"><h2>영상 링크 설정</h2><button data-dismiss class="close" aria-label="닫기">×</button></div><p class="help">이 브라우저에만 적용됩니다. 사이트 전체에 적용하려면 설정 파일을 내려받아 배포 폴더의 media.js를 교체하세요.</p><form class="form" id="films-form"><div class="field"><label for="channel-url">YouTube 채널</label><input id="channel-url" type="url"></div><div id="films-fields" class="stack"></div><p id="films-error" class="error" role="alert"></p><button class="btn primary" type="submit">이 기기에 저장</button><button class="btn outline" type="submit" value="file">설정 파일로 저장</button><button class="textbtn" type="button" data-default>기본 링크로 복원</button></form></dialog><div id="toast" class="toast" role="status" hidden></div>'''
def head(p,single=False):
 key=p['key']; url=BASE+('' if key=='index' else key+'.html')
 title=p['title']+' | roomplantlab'; img=BASE+(p['img'] if not p['img'].endswith('.svg') else 'assets/hero.webp'); desc=p['desc']
 graph=[{'@type':'WebSite','@id':BASE+'#website','url':BASE,'name':'roomplantlab','inLanguage':'ko-KR'},{'@type':p['typ'],'name':p['title'],'headline':p['title'],'url':url,'description':desc,'image':img,'inLanguage':'ko-KR','isPartOf':{'@id':BASE+'#website'},'author':{'@type':'Organization','name':'roomplantlab'}}]
 if key!=p['parent'] and key!='garden':
  graph.append({'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':text,'item':src} for i,(text,src) in enumerate([('홈',BASE),(nav[p['parent']],BASE+route(p['parent'])),(p['title'],url)])]})
 if p['typ']=='CollectionPage':graph.append({'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i+1,'name':e['title'],'url':BASE+route(e['key'])} for i,e in enumerate(x for x in entries if x['group']==nav[key])]})
 return f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="google-site-verification" content="juNN3xEwYFCu4iW8RumbsMPlZesr_xJxU5OPleNx2_0" />
<meta name="description" content="{esc(desc)}"><meta name="theme-color" content="#ffffff">
<link rel="canonical" href="{url}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:type" content="{'article' if p['typ']=='Article' else 'website'}">
'''+('<meta name="robots" content="noindex,nofollow">' if key=='garden' else '<script type="application/ld+json">'+dump({'@context':'https://schema.org','@graph':graph})+'</script>')
extra=json.loads(load('extra.json'))
entries.extend(extra)
sitejs='const RPL_DATA='+dump(dict(entries=entries,plants=[{k:p[k] for k in ('name','id','latin','level','shade','dry','alias')} for p in plants],stories=dict(zip(keys,storytitles)),chapters=['chapter-'+b['id'] for b in book]))+';\n'+load('app.js')
if any("kind" in x and x["id"] not in credits for x in plants):render(out)
put('assets/app.js',sitejs)
for k,p in pages.items():
 full=head(p)+'''<link rel="stylesheet" href="assets/site.css"></head>'''+f'''<body data-page="{k}">'''+top(p['parent'])+f'''<main id="main" tabindex="-1"><div id="public">{p['body']}</div>'''+''+'</main>'+foot+''+'<script src="media.js"></script><script src="assets/app.js"></script>'+('<script src="assets/garden.js"></script>' if k=='garden' else '')+'</body></html>'
 put(k+'.html',full)
for k in ['book','lab',*[e['key'] for e in extra]]:pages[k]=None
put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+BASE+('' if k=='index' else route(k))+'</loc></url>\n' for k in pages if k!='garden')+'</urlset>')
print(len(plants), len(issues), len(pages))

# ==========================================
# Google Analytics 4 공통 태그 자동 삽입
# ==========================================

analytics_tag = '<script defer src="https://roomplantlab.github.io/analytics.js"></script>'
analytics_count = 0

for html_file in out.glob("*.html"):

    content = html_file.read_text(encoding="utf-8")

    # 중복 삽입 방지
    if '/analytics.js' in content:
        continue

    # head 태그 존재 여부 확인
    if "</head>" not in content:
        raise ValueError(
            f"head 태그를 찾을 수 없습니다: {html_file.name}"
        )

    # head 종료 직전에 공통 분석 코드 삽입
    content = content.replace(
        "</head>",
        f"\n{analytics_tag}\n</head>",
        1
    )

    html_file.write_text(
        content,
        encoding="utf-8"
    )

    analytics_count += 1

print(
    f"GA4 analytics.js applied: {analytics_count} pages"
)

# ==========================================
# GA4 태그 최종 검수
# ==========================================

for html_file in out.glob("*.html"):

    content = html_file.read_text(encoding="utf-8")

    if content.count('/analytics.js') != 1:
        raise ValueError(
            f"GA4 태그 누락 또는 중복: {html_file.name}"
        )

print("GA4 validation PASS")

# 기존 사이트 자동 검수 실행
import runpy

runpy.run_path(str(toolroot / "check.py"))