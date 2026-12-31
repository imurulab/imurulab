/* IMURU: fictional employee encounter. No external service or tracking. */
(() => {
  'use strict';
  if (document.getElementById('imuru-staff-encounter')) return;
  const script = document.currentScript;
  const portraitUrl = new URL('images/staff-encounter-portraits.webp', script.src).href;
  const KEY = 'imuru.staff-greeting.v1.seen';
  const DELAY = 30000;
  const staff = [
    {name:'田中 直人',role:'遊び研究部・主任研究員（自称）',pos:'0% 0%',home:['あの……見学の方ですか？ 勝手に入っていいんでしたっけ。私も勝手に入りましたけど。','何かお探しですか？ 私に聞いても大抵わかりません。'],life:['余暇の計算ですか？ ……会議時間は、余暇に含めない方がいいと思います。']},
    {name:'鈴木 美咲',role:'アガベ研究・販売部・栽培担当（自称）',pos:'50% 0%',home:['すみません、どちら様ですか？ 植物には触らないでくださいね。社員については特に規定がありません。','見学の方……ですよね？ 水やりを頼まれるかと思いました。'],life:['そんなに時間の残高を気にするんですか？ ……植物には聞かないでくださいね。']},
    {name:'山本 健一',role:'企画研究部・試作担当（自称）',pos:'100% 0%',home:['えっと、関係者の方ですか？ 試作品の持ち出しは、一応、禁止ということになっています。','所長から何か聞いて来られたんですか？ ……私にはまだ何も伝わっていません。'],life:['その計算結果、提出する予定ですか？ いえ、提出先は知りませんが。']},
    {name:'エミリー・佐々木',role:'クリエイター部門・映像制作担当（自称）',pos:'0% 50%',home:['もしかして、取材ですか？ まだ公開できるものか確認していないんですけど。'],study:['あの、まさか字幕の誤りを探しに来たんじゃないですよね？ ……違うなら安心です。']},
    {name:'杉浦 正彦',role:'言語研究部・部長（自称）',pos:'50% 50%',home:['失礼ですが、どの部署の紹介で？ ……紹介が不要でしたか。そうですか。'],study:['学習目的でいらしたんですよね？ それなら結構です。進捗報告までは求めません。']},
    {name:'田辺 和也',role:'遊び研究部・主任（自称）',pos:'100% 50%',home:['あの、私に用ですか？ もし仕事の依頼なら、別の主任を探していただけると。'],life:['退職について調べていますか？ ……私の退職手続きの話ではないですよね。']},
    {name:'マイケル・ブラウン',role:'企画研究部・課長（自称）',pos:'0% 100%',home:['お約束はありますか？ ……いえ、この研究所に予約制度があるのかも、私は把握していません。'],life:['お金の話ですか？ 先に確認ですが、私の給料についてではありませんよね。']},
    {name:'大橋 邦夫',role:'言語研究部・技術顧問（自称）',pos:'50% 100%',home:['最近は知らない方がよく来るようになりましたね。……ええ、見学は自由ですけども。'],study:['ちょっと待ってください。私の教え方を評価しにいらしたわけではないですよね？']},
    {name:'松井 美紀',role:'音源配信部・部長（自称）',pos:'100% 100%',home:['何かお困りでしょうか。……苦情の受付窓口をお探しではないですよね？'],study:['配信についてのお問い合わせですか？ でしたら一度、担当者を確認させてください。']}
  ];
  const path = location.pathname.split('/').pop() || 'index.html';
  const topic = path === 'life-assets.html' ? 'life' : path === 'study.html' ? 'study' : 'home';
  // If session storage is blocked, never auto-open: avoid repeated interruptions.
  function seen() { try { return sessionStorage.getItem(KEY) === '1'; } catch { return true; } }
  let consumed = seen(), timer = null, last = '';
  const host = document.createElement('div');
  host.id = 'imuru-staff-encounter';
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = '<style>'+
    ':host{all:initial;position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:90;width:min(330px,calc(100vw - 32px));pointer-events:none;font-family:system-ui,-apple-system,"Yu Gothic",Meiryo,sans-serif;color:#e2e8f0;line-height:1.65}'+
    '*{box-sizing:border-box}button{font:inherit;cursor:pointer;color:inherit}button:focus-visible{outline:2px solid #7dd3fc;outline-offset:3px}[hidden]{display:none!important}'+
    '.panel{pointer-events:auto;position:relative;background:#111b2c;border:1px solid #42556c;border-radius:12px;box-shadow:0 8px 32px #0007;padding:14px 15px 12px;animation:enter .18s ease-out;max-height:calc(100dvh - 32px);overflow:auto}'+
    '.person{display:flex;align-items:center;gap:10px;padding-right:36px}.portrait{width:48px;height:48px;flex:none;background-color:#28374a;background-size:300% 300%;background-repeat:no-repeat;border-radius:50%;border:1px solid #53657c}.name{font-size:14px;font-weight:700;line-height:1.4}.role{font-size:10px;color:#a6b5c9;line-height:1.5;margin-top:3px}'+
    '.close{position:absolute;right:7px;top:7px;background:transparent;border:0;width:44px;height:44px;font-size:24px;color:#cbd5e1;border-radius:7px}.message{font-size:14px;margin:12px 0 10px;line-height:1.75}.bottom{border-top:1px solid #344559;padding-top:6px;display:flex;align-items:center;justify-content:space-between;gap:8px}.bottom small{font-size:10px;color:#a6b5c9}.next{background:none;border:0;color:#7dd3fc;font-size:12px;min-height:36px;padding:4px 0}.launcher{pointer-events:auto;display:block;margin-left:auto;background:#111b2c;border:1px solid #42556c;border-radius:18px;padding:6px 11px;min-height:36px;font-size:11px;color:#a6b5c9}'+
    '@keyframes enter{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.panel{animation:none}}@media(max-width:480px){:host{width:min(310px,calc(100vw - 24px));right:12px;bottom:max(12px,env(safe-area-inset-bottom))}}@media print{:host{display:none}}'+
    '</style><section class="panel" hidden aria-label="架空の社員からのひとこと"><div class="person"><div class="portrait" aria-hidden="true"></div><div><div class="name"></div><div class="role"></div></div></div><button type="button" class="close" aria-label="社員のひとことを閉じる">×</button><p class="message" role="status" aria-live="polite"></p><div class="bottom"><small>架空の社員・定型会話</small><button type="button" class="next">別のひとこと</button></div></section><button type="button" class="launcher" aria-label="社員のひとことを開く" aria-expanded="false">社員のひとこと</button>';
  document.body.appendChild(host);
  const $ = s => root.querySelector(s);
  const panel = $('.panel'), launcher = $('.launcher'), close = $('.close');
  function clearTimer(){ if(timer !== null){clearTimeout(timer);timer=null;} }
  function mark(){ consumed=true; try{sessionStorage.setItem(KEY,'1');}catch{} }
  function render(){
    let pool = staff.flatMap(s => (s[topic] || []).map(message => ({s,message})));
    if(!pool.length)pool=staff.flatMap(s=>s.home.map(message=>({s,message})));
    if(pool.length>1)pool=pool.filter(x=>x.message!==last);
    const {s,message} = pool[Math.floor(Math.random()*pool.length)];
    last=message;
    $('.portrait').style.backgroundImage='url("'+portraitUrl+'")';
    $('.portrait').style.backgroundPosition=s.pos;
    $('.name').textContent=s.name;$('.role').textContent=s.role;$('.message').textContent=message;
  }
  function open(manual){
    clearTimer();
    if(!manual && (consumed || seen() || document.hidden)) return;
    mark(); render(); panel.hidden=false; launcher.hidden=true;
    launcher.setAttribute('aria-expanded','true');
    if(manual)close.focus();
  }
  function hide(){
    clearTimer();mark();panel.hidden=true;launcher.hidden=false;
    launcher.setAttribute('aria-expanded','false');launcher.focus();
  }
  function attempt(){
    timer=null;
    if(consumed || seen() || document.hidden)return;
    const active=document.activeElement;
    if(document.querySelector('#keyOverlay.active, dialog[open], [aria-modal="true"]') ||
      (active && active.matches('input,textarea,select,[contenteditable="true"]'))){
      timer=setTimeout(attempt,5000);return;
    }
    open(false);
  }
  function schedule(){clearTimer();if(!consumed && !seen() && !document.hidden)timer=setTimeout(attempt,DELAY);}
  launcher.addEventListener('click',()=>open(true));close.addEventListener('click',hide);
  $('.next').addEventListener('click',render);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden&&!document.querySelector('#keyOverlay.active,dialog[open],[aria-modal="true"]')){hide();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimer();else schedule();});
  // When restored from back/forward cache, the message remains dismissed.
  window.addEventListener('pagehide',()=>{clearTimer();if(!panel.hidden){panel.hidden=true;launcher.hidden=false;launcher.setAttribute('aria-expanded','false');}});
  window.addEventListener('pageshow',()=>{if(timer===null)schedule();});
  schedule();
})();
