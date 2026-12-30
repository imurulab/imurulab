(() => {
'use strict';
const endpoint = '__PUBLIC_ENDPOINT__';
const els = id => document.getElementById(id);
const fmt = n => Number(n).toLocaleString('ja-JP');
const iso = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const pages = {'/imurulab/research.html':'研究ログ','/imurulab/inventions.html':'存在しなかった発明展','/imurulab/unsolved.html':'まだ答えを出していない研究','/imurulab/study.html':'復習ラボ','/imurulab/employees.html':'社員紹介'};
function render(s) {
  if (!s || s.version !== 1) throw Error('invalid snapshot');
  const updated = s.updatedAt && !isNaN(Date.parse(s.updatedAt)) ? new Date(s.updatedAt).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',dateStyle:'medium',timeStyle:'short'}) : '';
  if (s.status === 'waiting') { els('status').textContent='GA4接続済み。前日までの初回集計を待っています。'+(updated?' 最終確認：'+updated:''); return; }
  if (s.status !== 'ready' || ![s.users,s.views,s.average].every(num) || !iso(s.from) || !iso(s.end) || !Array.isArray(s.daily) || !Array.isArray(s.ranking)) throw Error('invalid data');
  els('users').textContent=fmt(s.users);els('views').textContent=fmt(s.views);els('average').textContent=fmt(s.average);
  els('period').textContent=s.from+' ～ '+s.end;
  els('status').textContent='GA4実測集計／'+(updated?'最終更新：'+updated:'更新時刻不明')+(s.updatedAt && Date.now()-Date.parse(s.updatedAt)>2*86400000?'（更新遅延あり）':'')+'。日本時間・前日まで。';
  const list=els('ranking');list.replaceChildren();const valid=s.ranking.filter(r=>r&&Object.hasOwn(pages,r.path)&&num(r.views)&&r.views>0).sort((a,b)=>b.views-a.views).slice(0,5);
  els('ranking-note').textContent=valid.length?'研究ページの閲覧数順。':'この期間に計測された研究ページ閲覧はありません。';
  valid.forEach((r,i)=>{const li=document.createElement('li'), a=document.createElement('a'), n=document.createElement('span');a.href=r.path;a.textContent=(i+1)+'位　'+pages[r.path];n.className='rank-num';n.textContent=fmt(r.views)+'回';li.append(a,n);list.append(li)});
  const daily=s.daily.filter(d=>d&&iso(d.date)&&num(d.views)).slice(-30);if(!daily.length)return;
  const chart=els('chart');chart.replaceChildren();chart.classList.remove('empty');chart.setAttribute('aria-label','日別閲覧数の棒グラフ。詳細は日別データから確認できます。');
  const max=Math.max(1,...daily.map(d=>d.views));const detail=els('daily-list');detail.replaceChildren();
  daily.forEach(d=>{const bar=document.createElement('div');bar.className='bar';bar.style.height=(d.views/max*100)+'%';bar.title=d.date+'：'+fmt(d.views)+'回';chart.append(bar);const li=document.createElement('li'), label=document.createElement('span'), n=document.createElement('span');label.textContent=d.date;n.textContent=fmt(d.views)+'回';li.append(label,n);detail.append(li)});
  els('chart-start').textContent=daily[0].date;els('chart-end').textContent=daily.at(-1).date;els('daily-details').hidden=false;
}
if(!endpoint.startsWith('https://')) {els('status').textContent='自動集計の接続準備中です。数値はまだ公開していません。';return;}
fetch(endpoint,{credentials:'omit',cache:'no-store',redirect:'follow'}).then(r=>{if(!r.ok)throw Error('request failed');return r.json()}).then(render).catch(()=>{els('status').textContent='現在、集計データを取得できません。時間をおいてご確認ください。';});
})();