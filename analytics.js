/* IMURU research site: GA4, opt-in only. */
(() => {
  'use strict';
  const id = 'G-8JQ095TNZ2';
  const key = 'imuru_analytics_choice_v1';
  const privacyPage = document.currentScript.hasAttribute('data-no-measure');
  let loaded = false;
  let banner;
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  if (choice !== 'allow' && choice !== 'deny') choice = null;
  window['ga-disable-' + id] = true;
  function cleanURL(url) {
    if (!url) return '';
    try { const u = new URL(url); return u.origin + u.pathname; } catch { return ''; }
  }
  function start() {
    if (privacyPage || choice !== 'allow') return;
    window['ga-disable-' + id] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    gtag('js', new Date());
    gtag('config', id, {
      allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_prefix:'imuru', cookie_path:'/imurulab/',
      page_location:cleanURL(location.href), page_referrer:cleanURL(document.referrer)
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(tag);
  }
  function refresh() {
    window['ga-disable-' + id] = choice !== 'allow' || privacyPage;
    if (choice === 'allow') start();
    else if (choice === 'deny') {
      for (const part of document.cookie.split(';')) {
        const name = part.split('=')[0].trim();
        if (name.startsWith('imuru_')) {
          for (const path of ['/imurulab/', '/']) {
            document.cookie = name + '=; Max-Age=0; path=' + path + '; Secure; SameSite=Lax';
            document.cookie = name + '=; Max-Age=0; path=' + path + '; domain=' + location.hostname + '; Secure; SameSite=Lax';
          }
        }
      }
    }
    const status = document.querySelector('[data-analytics-status]');
    if (status) status.textContent = choice === 'allow' ? '現在：許可する' : choice === 'deny' ? '現在：許可しない' : '現在：未選択（計測なし）';
    if (choice && banner) { banner.remove(); banner = null; }
  }
  function select(next) {
    choice = next;
    try { localStorage.setItem(key, choice); } catch {}
    refresh();
  }
  function button(label,value) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => select(value));
    b.style.cssText = 'font:inherit;color:#f2f2f2;background:#202a35;border:1px solid #8395a6;border-radius:5px;padding:9px 16px;cursor:pointer;min-height:42px';
    return b;
  }
  if (!privacyPage && !choice) {
    banner = document.createElement('aside');
    banner.setAttribute('aria-label','アクセス解析の設定');
    banner.style.cssText = 'position:fixed;bottom:12px;left:50%;transform:translateX(-50%);box-sizing:border-box;width:calc(100% - 24px);max-width:660px;z-index:2147483647;padding:16px;border-radius:8px;background:#141c24;color:#f3f4f6;border:1px solid #67798a;box-shadow:0 6px 24px #0008;font:13px/1.6 system-ui,sans-serif;text-align:left;max-height:85vh;overflow:auto';
    const p = document.createElement('p');
    p.style.margin = '0 0 10px';
    p.textContent = 'サイト改善のため、Google Analyticsによるアクセス解析を使用します。許可しなくても閲覧できます。';
    const a = document.createElement('a');
    a.href = '/imurulab/privacy.html'; a.textContent = '詳しい利用方針'; a.style.cssText = 'color:#bddaff;text-decoration:underline;margin-left:8px';
    p.appendChild(a);
    const controls = document.createElement('div');
    controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
    controls.append(button('許可する','allow'), button('許可しない','deny'));
    banner.append(p,controls);
    document.body.appendChild(banner);
  }
  document.querySelectorAll('[data-analytics-choice]').forEach(b => b.addEventListener('click', () => select(b.dataset.analyticsChoice)));
  window.addEventListener('storage', e => { if (e.key === key) { choice = e.newValue === 'allow' || e.newValue === 'deny' ? e.newValue : null; refresh(); } });
  refresh();
})();
