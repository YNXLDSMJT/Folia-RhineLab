import {fillBands} from './spectrum.mjs'
import {ArchiveScene} from './scene/scene'
import {ArchiveCatalog} from './scene/data'
import {wrap} from './scene/archive-loop'
import {SpectrumEnvelope} from './scene/archive-play-motion'
import {fullMotion,reducedMotion} from './scene/motion-preferences'
import {qualityPresets} from './scene/render-quality'
import {ModelViewer} from './scene/model-viewer'
import {InspectionOverlay} from './inspection-overlay'
import {welcomeOpacity} from './startup/arrival.mjs'
import {BootSequence,BOOT_DURATION} from './startup/boot'
import {openingMarkup} from './startup/markup'
import {logo} from './scene/brand'
import {readQueue,collections,key,playItem,localSignals} from './queue.mjs'
import {
  CURATED_PALETTE,
  EQ_PRESETS,
  ArchiveVault,
  songKey,
  resolveMoodAccent,
  intensityInfo,
  renderHighlightedLyric,
} from './personalize.mjs'
import styles from './terminal.css'
import inspectionStyle from './inspection-overlay.css'
import viewerStyle from './viewer.css'
import bootStyle from './startup/opening.css'

const ico={
  search:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.2" cy="7.2" r="4.6"/><path d="M10.7 10.7 13.8 13.8"/></svg>`,
  eq:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" aria-hidden="true"><path d="M3.2 12.6V9.2M3.2 6.4V3.4M8 12.6V6.6M8 3.8V3.4M12.8 12.6V8.4M12.8 5.6V3.4"/><circle cx="3.2" cy="7.8" r="1.3"/><circle cx="8" cy="5.2" r="1.3"/><circle cx="12.8" cy="7" r="1.3"/></svg>`,
  moon:`<svg class="ico ico-moon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.9 9.7A5.4 5.4 0 0 1 6.3 3.1a5.5 5.5 0 1 0 6.6 6.6Z"/></svg>`,
  sun:`<svg class="ico ico-sun" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="2.8"/><path d="M8 2.1v1.4M8 12.5v1.4M2.1 8h1.4M12.5 8h1.4M3.8 3.8l1 1M11.2 11.2l1 1M12.2 3.8l-1 1M4.8 11.2l-1 1"/></svg>`,
  sliders:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.4 4.5h11.2M2.4 8h11.2M2.4 11.5h11.2"/><circle cx="5.6" cy="4.5" r="1.35" fill="var(--bg)"/><circle cx="10.4" cy="8" r="1.35" fill="var(--bg)"/><circle cx="6.8" cy="11.5" r="1.35" fill="var(--bg)"/></svg>`,
  arrowUpRight:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.8 11.2 11.2 4.8M6.2 4.8h5v5"/></svg>`,
  arrowLeft:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.2 8H3.8M7.2 4.6 3.8 8l3.4 3.4"/></svg>`,
  up:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 12.4V3.6M4.6 7 8 3.6 11.4 7"/></svg>`,
  down:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3.6v8.8M4.6 9 8 12.4 11.4 9"/></svg>`,
  prev:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 3.8v8.4"/><path d="M11.8 4.2 6.5 8l5.3 3.8V4.2Z" fill="currentColor" stroke="none"/></svg>`,
  next:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.8 3.8v8.4"/><path d="M4.2 4.2 9.5 8l-5.3 3.8V4.2Z" fill="currentColor" stroke="none"/></svg>`,
  play:`<svg class="ico ico-play" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5.1 3.6 12.5 8l-7.4 4.4V3.6Z"/></svg>`,
  pause:`<svg class="ico ico-pause" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="4.5" y="3.5" width="2.4" height="9" rx=".8"/><rect x="9.1" y="3.5" width="2.4" height="9" rx=".8"/></svg>`,
  heart:`<svg class="ico ico-heart" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13.1S2.6 9.8 2.6 6.1A3.1 3.1 0 0 1 8 4.1a3.1 3.1 0 0 1 5.4 2c0 3.7-5.4 7-5.4 7Z"/></svg>`,
  repeat:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.6 3.2 13.4 5l-1.8 1.8"/><path d="M2.8 7.6V6.4A1.4 1.4 0 0 1 4.2 5h9.2"/><path d="M4.4 12.8 2.6 11l1.8-1.8"/><path d="M13.2 8.4v1.2a1.4 1.4 0 0 1-1.4 1.4H2.6"/></svg>`,
  shuffle:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.6 3.2 13.5 5l-1.9 1.8"/><path d="M11.6 9.2 13.5 11l-1.9 1.8"/><path d="M2.5 5h2.2c1.2 0 1.9.7 2.8 2.2l1 1.6C9.4 10.3 10.1 11 11.3 11h2.2"/><path d="M2.5 11h2.2c1 0 1.7-.5 2.4-1.6M9.1 6.4C9.8 5.4 10.4 5 11.3 5h2.2"/></svg>`,
  volume:`<svg class="ico ico-vol-on" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.3h2.4L8.6 3.8v8.4L5.4 9.7H3a.8.8 0 0 1-.8-.8V7.1a.8.8 0 0 1 .8-.8Z"/><path d="M11 5.8a3.2 3.2 0 0 1 0 4.4M12.7 4.2a5.4 5.4 0 0 1 0 7.6"/></svg>`,
  mute:`<svg class="ico ico-vol-off" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.3h2.4L8.6 3.8v8.4L5.4 9.7H3a.8.8 0 0 1-.8-.8V7.1a.8.8 0 0 1 .8-.8Z"/><path d="M11.2 6.2 14 9M14 6.2 11.2 9"/></svg>`,
  stage:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.2" y="3.2" width="11.6" height="9.6" rx="1.8"/><path d="M5.2 6.8h5.6M5.2 9.4h3.6"/></svg>`,
  spark:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.2 9.4 6.6 13.8 8 9.4 9.4 8 13.8 6.6 9.4 2.2 8 6.6 6.6 8 2.2Z"/></svg>`,
  plus:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M8 3.6v8.8M3.6 8h8.8"/></svg>`,
  close:`<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" aria-hidden="true"><path d="M4.2 4.2 11.8 11.8M11.8 4.2 4.2 11.8"/></svg>`,
}

const swatchMarkup = CURATED_PALETTE.map(c =>
  `<button type="button" class="swatch${c.id==='auto'?' is-auto':''}" data-accent="${c.hex}" title="${c.label}" aria-label="${c.label}">${c.hex?`<i style="background:${c.hex}"></i>`:`<span>AI</span>`}</button>`
).join('')

const eqPresetMarkup = [
  ...EQ_PRESETS.map(p => `<button type="button" data-eq-mode="preset:${p.id}">${p.label}</button>`),
  `<button type="button" data-eq-mode="custom:custom1">自定 1</button>`,
  `<button type="button" data-eq-mode="custom:custom2">自定 2</button>`,
].join('')

const template=`
<style>${bootStyle}\n${inspectionStyle}\n${viewerStyle}\n${styles}</style>
<section class="lab" style="visibility:hidden" tabindex="-1" aria-label="莱茵生命音乐档案">
<div class="rhine-scene" tabindex="0" aria-label="上下翻阅曲目，左右切换专辑，回车播放">
<svg class="rhine-inspection-marks" preserveAspectRatio="none"><path class="rhine-inspection-lines"/><g/><circle class="rhine-inspection-point" r="1.8"/></svg>
<div class="rhine-inspection-text">CONFIDENTIALITY<strong></strong></div></div>
<div class="mood-veil" aria-hidden="true"></div>
<div class="hud">
<header class="top">
<button id="brand" title="重播启动动画">${logo}<span>RHINE LAB<small>ACOUSTIC ARCHIVE</small></span></button>
<div class="tools-wrap">
<div class="tools" role="toolbar" aria-label="档案操作">
<button id="find" class="tool-btn" title="检索播放队列或全网搜歌 (/)">${ico.search}<span>检索</span><kbd>/</kbd></button>
<span class="tool-sep" aria-hidden="true"></span>
<button id="eq-btn" class="tool-btn" aria-expanded="false" aria-controls="eq-panel" title="声学调音台与单曲音效记忆">${ico.eq}<span>声学</span></button>
<span class="tool-sep" aria-hidden="true"></span>
<button id="theme" class="tool-btn" title="切换明暗外观">${ico.moon}${ico.sun}<span class="theme-label">暗色</span></button>
<span class="tool-sep" aria-hidden="true"></span>
<button id="settings-btn" class="tool-btn" aria-expanded="false" aria-controls="settings-panel" title="显示与个性化偏好">${ico.sliders}<span>显示</span></button>
</div>
<div id="eq-panel" class="popover-panel eq-panel" data-open="false" inert role="dialog" aria-label="莱茵声学调音台">
<div class="pref-head"><span>声学调音台</span><small id="eq-state-tag">ACOUSTIC EQ</small></div>
<p class="eq-hint" id="eq-hint" hidden></p>
<div class="pref-seg cols-4" id="eq-presets" role="group" aria-label="音效预设">${eqPresetMarkup}</div>
<div class="eq-sliders" id="eq-sliders" aria-label="10 段频率均衡"></div>
<div class="eq-footer">
<button type="button" id="eq-bind-song" class="eq-action">${ico.spark}<span>为此曲记住音效</span></button>
<button type="button" id="eq-reset" class="eq-action ghost">恢复默认</button>
</div>
</div>
<div id="settings-panel" class="popover-panel settings-panel" data-open="false" inert role="dialog" aria-label="显示与个性化偏好">
<div class="pref-group">
<div class="pref-head"><span>色彩意境</span><small>AI MOOD COLOR</small></div>
<div class="pref-seg cols-2" role="group" aria-label="色彩意境">
<button type="button" data-pref="adaptiveColor" data-value="on">一歌一色</button>
<button type="button" data-pref="adaptiveColor" data-value="off">经典莱茵橙</button>
</div>
</div>
<div class="pref-group">
<div class="pref-head"><span>卡片顶边歌词</span><small>SPINE LYRIC</small></div>
<div class="pref-seg cols-2" role="group" aria-label="卡片顶边歌词">
<button type="button" data-pref="spineLyric" data-value="off">仅底栏</button>
<button type="button" data-pref="spineLyric" data-value="on">底栏和卡片顶边</button>
</div>
</div>
<div class="pref-group">
<div class="pref-head"><span>字体风格</span><small>TYPEFACE</small></div>
<div class="pref-seg" role="group" aria-label="字体风格">
<button type="button" data-pref="typeface" data-value="lab">终端黑体</button>
<button type="button" data-pref="typeface" data-value="modern">简约黑体</button>
<button type="button" data-pref="typeface" data-value="book">典藏宋体</button>
</div>
</div>
<div class="pref-group">
<div class="pref-head"><span>渲染画质</span><small>QUALITY</small></div>
<div class="pref-seg cols-4" role="group" aria-label="渲染画质">
<button type="button" data-pref="quality" data-value="performance">流畅<em>1×</em></button>
<button type="button" data-pref="quality" data-value="original">均衡<em>1.25×</em></button>
<button type="button" data-pref="quality" data-value="high">高清<em>1.5×</em></button>
<button type="button" data-pref="quality" data-value="ultra">极致<em>2×</em></button>
</div>
</div>
<div class="pref-group">
<div class="pref-head"><span>入场方式</span><small>ENTRANCE · 切换即预览</small></div>
<div class="pref-seg cols-2" role="group" aria-label="入场方式">
<button type="button" data-pref="entrance" data-value="sea">卡片海浪</button>
<button type="button" data-pref="entrance" data-value="click">右上点选</button>
</div>
</div>
<div class="pref-group">
<div class="pref-head"><span>音乐律动</span><small>RHYTHM</small></div>
<div class="pref-seg cols-4" role="group" aria-label="音乐律动">
<button type="button" data-pref="rhythm" data-value="wave">波纹</button>
<button type="button" data-pref="rhythm" data-value="lift">分层</button>
<button type="button" data-pref="rhythm" data-value="legacy">经典</button>
<button type="button" data-pref="rhythm" data-value="off">关闭</button>
</div>
</div>
<div class="pref-group">
<div class="pref-head"><span>静置微澜</span><small>AMBIENT SWELL</small></div>
<div class="pref-seg cols-2" role="group" aria-label="静置微澜">
<button type="button" data-pref="ambient" data-value="on">微微起伏</button>
<button type="button" data-pref="ambient" data-value="off">完全静止</button>
</div>
</div>
</div>
</div>
</header>
<div class="rail"><span>01</span><i></i>FOLIA　/　RECORDS</div>
<section class="selected"><button id="jacket" title="抽取档案"><img alt="选中歌曲封面" hidden><span>NO ART</span></button><div class="meta">
<div class="index"><b id="number"></b> <span id="total"></span><em id="lane"></em></div>
<h1 id="title"></h1><p id="artist"></p>
<div class="mood-chip" id="mood-chip" hidden><span class="mood-ico" id="mood-ico"></span><strong id="mood-name"></strong><small id="mood-meta"></small></div>
<div class="actions"><button id="detail"><span>抽取档案</span>${ico.arrowUpRight}</button><button class="primary" id="play">${ico.play}<span>播放</span></button><button id="stage-quick" class="icon-btn" title="进入 Folia 全屏歌词舞台" aria-label="进入歌词舞台">${ico.stage}</button></div>
</div></section>
<section class="dossier" hidden>
<div class="index"><b id="serial"></b><span id="phase">DECRYPTING</span></div>
<h2 id="name"></h2><p id="by"></p>
<div class="record"><img id="art" alt="专辑封面" hidden><div><small>ALBUM / 专辑</small><strong id="album"></strong><small id="origin"></small></div></div>
<div class="personal-box">
<div class="ai-memo" id="ai-memo" hidden><div class="ai-memo-head">${ico.spark}<strong id="ai-theme-title"></strong><span id="ai-intensity"></span></div><p id="ai-theme-desc"></p></div>
<div class="vault-row">
<span class="vault-label">专属色卡</span>
<div class="swatches" id="swatches" role="group" aria-label="单曲专属色卡">${swatchMarkup}</div>
</div>
<div class="vault-row note-row">
<span class="vault-label">私人备注</span>
<input type="text" id="song-note" placeholder="写一句属于这首歌的心情或档案备注…" maxlength="200">
</div>
<div class="vault-row eq-row" id="dossier-eq-row">
<span class="vault-label">单曲音效</span>
<span class="vault-eq-val" id="dossier-eq-val">跟随全局声学</span>
<button type="button" id="dossier-eq-clear" class="vault-clear" hidden>清除</button>
</div>
</div>
<div class="actions"><button id="collapse">${ico.arrowLeft}<span>归档</span></button><button id="study"><span>360° 拆解</span></button><button id="dossier-stage">${ico.stage}<span>歌词舞台</span></button><button class="primary" id="listen">${ico.play}<span>播放</span></button></div>
</section>
<nav class="step"><button id="up" aria-label="上一份档案">${ico.up}</button><span id="counter"></span><button id="down" aria-label="下一份档案">${ico.down}</button></nav>
<div class="empty" hidden><small>NO RECORDS　 /　 00</small><h2>播放队列为空</h2><p>在 Folia 播放一首歌，或按 <kbd>/</kbd> 切换「全网发现」直接搜歌点播。</p></div>
<div class="status" role="status">正在装配三维档案…</div>
<footer class="transport">
<div class="now-wrap"><button id="now" title="定位正在播放的歌曲"></button><div class="eq-viz" id="eq-viz" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
<div class="transport-buttons">
<button id="loop" title="切换循环模式" aria-label="循环模式" data-mode="off">${ico.repeat}<em class="loop-one">1</em></button>
<button id="prev" title="上一曲" aria-label="上一曲">${ico.prev}</button>
<button id="toggle" title="播放或暂停" aria-label="播放或暂停">${ico.play}${ico.pause}</button>
<button id="next" title="下一曲" aria-label="下一曲">${ico.next}</button>
<button id="shuffle" title="随机洗牌当前队列" aria-label="队列洗牌">${ico.shuffle}</button>
<button id="like" title="收藏当前播放的歌曲" aria-label="收藏">${ico.heart}</button>
</div>
<button id="lyric" title="展开同步歌词">同步歌词</button>
<div class="transport-right">
<div class="vol-wrap">
<button id="mute" title="静音或取消静音" aria-label="静音">${ico.volume}${ico.mute}</button>
<div class="vol-slider-box"><input type="range" id="vol" min="0" max="100" step="1" aria-label="音量"></div>
</div>
<button id="stage-btn" class="stage-btn" title="切换到 Folia 全屏歌词舞台" aria-label="歌词舞台">${ico.stage}</button>
<span id="time"></span>
</div>
<div class="bar-hit" id="bar-hit" role="slider" aria-label="播放进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><div class="bar"><i id="bar-fill"></i><span class="bar-thumb" id="bar-thumb"></span></div><span class="bar-tip" id="bar-tip" hidden>00:00</span></div>
</footer>
</div>
<div class="drawer-backdrop" data-open="false"></div>
<aside class="drawer" data-open="false" inert>
<div class="drawer-tabs" id="drawer-tabs" hidden>
<button type="button" data-search-tab="queue" aria-pressed="true">当前队列</button>
<button type="button" data-search-tab="omni" aria-pressed="false">全网发现</button>
</div>
<div class="omni-providers" id="omni-providers" hidden></div>
<div class="drawer-head">${ico.search}<input type="search" id="drawer-input" placeholder="检索队列中的歌曲 / 歌手 / 专辑" maxlength="200"><strong id="caption"></strong><button id="dismiss" aria-label="关闭">${ico.close}</button></div>
<div id="results"></div>
</aside>
<div class="launch-veil" id="launch-veil" hidden aria-hidden="true">
<div class="launch-glow" id="launch-glow"></div>
<div class="launch-caption" id="launch-caption" data-visible="false"><img id="launch-cover" alt="" hidden><div class="launch-meta"><span class="launch-tag">ARCHIVE UNSEALED · 启封声学舞台</span><strong id="launch-title"></strong><small id="launch-artist"></small></div></div>
</div>
<div class="opening" hidden><div class="opening-bg" aria-hidden="true"><svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke-width="2.2"><path d="M-210 705C-45 705 182 704 247 567C337 377 99 306 4 435S27 680 169 631C309 584 227 314 279 111S568-113 568-113"/><path d="M1560-80C1374 114 1671 168 1601 323S1371 367 1431 480S1692 666 1559 787S1329 886 1498 1130"/><circle cx="1450" cy="648" r="346"/><circle cx="1450" cy="648" r="348"/></g></svg></div><div class="rhine-startup-stage"></div><button id="skip"><span>跳过　ESC</span>${ico.arrowUpRight}</button></div>
</section>`

const stamp=sec=>String(Math.floor((sec||0)/60)).padStart(2,'0')+':'+String(Math.floor((sec||0)%60)).padStart(2,'0')
const no=i=>String(i+1).padStart(4,'0')
const LOOP_ORDER=['off','all','one']
const LOOP_LABELS={off:'顺序播放',all:'列表循环',one:'单曲循环'}
const EQ_LABELS={flat:'原声',vocal:'人声',bass:'低音',hall:'音乐厅',lofi:'Lo-Fi',radio:'电台',custom1:'自定 1',custom2:'自定 2'}
const fmtHz=hz=>hz>=1000?(hz/1000)+'k':String(hz)

export async function start(root,f,signal,prefs){
  const pb=f.playback, $=s=>root.querySelector(s), $$=s=>root.querySelectorAll(s)
  root.innerHTML=template
  const lab=$('.lab'),host=$('.rhine-scene'), drawer=$('.drawer'), backdrop=$('.drawer-backdrop'), input=$('#drawer-input'), results=$('#results')
  const settingsPanel=$('#settings-panel'), settingsBtn=$('#settings-btn'), eqPanel=$('#eq-panel'), eqBtn=$('#eq-btn'), toolsWrap=$('.tools-wrap')
  const eqVizBars=[...$$('#eq-viz i')], barHit=$('#bar-hit'), barFill=$('#bar-fill'), barThumb=$('#bar-thumb'), barTip=$('#bar-tip')
  const volInput=$('#vol'), muteBtn=$('#mute'), loopBtn=$('#loop'), noteInput=$('#song-note')
  const launchVeil=$('#launch-veil'), launchGlow=$('#launch-glow'), launchCaption=$('#launch-caption'), launchCover=$('#launch-cover')
  const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal})
  const click=(id,fn)=>listen($('#'+id),'click',fn)
  const text=(s,value)=>{const el=$(s);if(el&&el.textContent!==value) el.textContent=value}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

  const vault=new ArchiveVault(f.storage)
  await vault.load(prefs)
  if(signal.aborted) return

  let frame=0,last=0,tick=0,ready=false,viewer,observer,scene,timeout,refreshTimer,hudTimer,omniTimer,omniAbort,launchTimer,artTimer
  let selected=0,snapshot={items:[],currentIndex:-1},detail=false,mode='',searchTab='queue',omniProvider=''
  let openPopover='',lines=[],line=-1,boot,bootStart=0,arrivalTime=-1,entryTarget=null,previousSong,nowIndex=-1,stageScale=1
  let currentDuration=0,seeking=false,seekRatio=0,aiTheme=null,eqState=null,eqDraft=null,volTimer=0,lastAutoEqKey=''
  let launchState=null,lastMoodCss='',wasGliding=false,glideUiDirty=false
  let store
  try {store=f.internals?.stores?.playback} catch {}
  const raw=()=>store?.getState()??{}
  const catalog=new ArchiveCatalog(), envelope=new SpectrumEnvelope(), samples=new Float32Array(128)
  const track=()=>catalog.records[selected]?.track
  const activeKey=()=>songKey(track()?.item?.song||track())
  const playingKey=()=>{
    const s=pb.getState()?.song
    return s?songKey(s):''
  }
  const scan=new InspectionOverlay({host,marks:$('svg.rhine-inspection-marks'),lines:$('.rhine-inspection-lines'),corners:$('.rhine-inspection-marks g'),point:$('.rhine-inspection-point'),label:$('.rhine-inspection-text'),labelValue:$('.rhine-inspection-text strong')})
  const clean=[]
  signal.addEventListener('abort',()=>{
    clearTimeout(timeout);clearTimeout(refreshTimer);clearTimeout(hudTimer);clearTimeout(omniTimer);clearTimeout(volTimer);clearTimeout(launchTimer);clearTimeout(artTimer)
    omniAbort?.abort();vault.dispose();cancelAnimationFrame(frame)
    observer?.disconnect()
    for(const off of clean) off?.()
    viewer?.dispose();scan.dispose();scene?.dispose()
  },{once:true})
  const signals=await localSignals(f)
  if(signal.aborted) return

  function message(s,ms=3000){
    clearTimeout(timeout)
    $('.status').hidden=!s
    text('.status',s)
    if(ms) timeout=setTimeout(()=>{$('.status').hidden=true},ms)
  }
  function action(fn){
    return async()=>{try {await fn()}catch(e){if(!signal.aborted)message('Folia 操作失败 · '+e.message)}}
  }
  function setPopover(kind){
    openPopover=kind||''
    for(const [name,panel,btn] of [['settings',settingsPanel,settingsBtn],['eq',eqPanel,eqBtn]]){
      const on=openPopover===name
      panel.dataset.open=String(on)
      panel.inert=!on
      btn.setAttribute('aria-expanded',String(on))
      btn.classList.toggle('is-active',on)
    }
    if(openPopover) lab.dataset.popover=openPopover
    else delete lab.dataset.popover
    if(openPopover==='eq') renderEq()
  }
  function syncPrefButtons(){
    const values={
      typeface:prefs.typeface||'lab',
      quality:prefs.quality||'high',
      entrance:prefs.entrance||'sea',
      rhythm:prefs.rhythm||'wave',
      ambient:prefs.ambient===false?'off':'on',
      adaptiveColor:prefs.adaptiveColor===false?'off':'on',
      spineLyric:prefs.spineLyric===true?'on':'off',
    }
    for(const btn of $$('[data-pref]')){
      const active=values[btn.dataset.pref]===btn.dataset.value
      btn.setAttribute('aria-pressed',String(active))
    }
  }
  function applyMotion(){
    const ambient=prefs.ambient!==false
    scene?.setMotion(reduced?reducedMotion():{...fullMotion(),idleWave:ambient,pointerParallax:ambient})
  }

  // ---- AI Mood Theme & Per-Song Accent Adaptation ----
  function readHostTheme(){
    try { aiTheme=f.theme?.getCurrent?.()||null } catch { aiTheme=null }
    applyMoodAndVaultUI()
  }
  function applyMoodAndVaultUI(){
    const t=track()
    const k=activeKey()
    const saved=vault.getSong(k)
    const isPlayingSelected=!!(k && k===playingKey())
    const liveTheme=isPlayingSelected?aiTheme:null
    const mood=resolveMoodAccent({
      customAccent:saved.accent,
      aiTheme:liveTheme||aiTheme,
      adaptive:prefs.adaptiveColor!==false,
      dark:!!prefs.dark,
    })
    const moodCss=mood.accent+'|'+mood.soft+'|'+mood.glow
    if(moodCss!==lastMoodCss){
      lastMoodCss=moodCss
      lab.style.setProperty('--accent',mood.accent)
      lab.style.setProperty('--accent-soft',mood.soft)
      lab.style.setProperty('--mood-glow',mood.glow)
      scene?.setAccentColor(mood.accent)
      viewer?.setAccentColor(mood.accent)
    }

    // Selected card compact mood chip (AI theme name or personal note badge)
    const chip=$('#mood-chip')
    const hasAi=!!(liveTheme?.name && liveTheme.name!=='Default')
    const hasPersonal=!!(saved.note||saved.eqPreset)
    if(t && (hasAi || hasPersonal)){
      chip.hidden=false
      const info=intensityInfo(liveTheme?.animationIntensity)
      const label=hasAi?liveTheme.name:(saved.note.slice(0,18)+(saved.note.length>18?'…':''))
      const meta=hasAi?(liveTheme.provider?'AI · '+info.label.split(' · ')[0]:info.label.split(' · ')[0]):(saved.eqPreset?('EQ · '+(EQ_LABELS[saved.eqPreset]||saved.eqPreset)):'私人典藏')
      text('#mood-name',label)
      text('#mood-meta',meta)
      chip.title=liveTheme?.description||saved.note||label
      const icoSlot=$('#mood-ico')
      const iconName=liveTheme?.lyricsIcons?.[0]
      if(iconName && f.ui?.icon && icoSlot.dataset.icon!==iconName){
        icoSlot.dataset.icon=iconName
        f.ui.icon(iconName,{size:13,strokeWidth:1.6}).then(svg=>{
          if(!signal.aborted && icoSlot.dataset.icon===iconName){
            icoSlot.replaceChildren()
            if(svg) icoSlot.append(svg)
          }
        }).catch(()=>{})
      }else if(!iconName){
        icoSlot.dataset.icon=''
        icoSlot.innerHTML=ico.spark
      }
    }else chip.hidden=true

    // Dossier AI memo + personal vault controls
    const aiMemo=$('#ai-memo')
    if(hasAi){
      aiMemo.hidden=false
      const info=intensityInfo(liveTheme.animationIntensity)
      text('#ai-theme-title',liveTheme.name+(liveTheme.provider?' · AI':''))
      text('#ai-intensity',info.label)
      text('#ai-theme-desc',liveTheme.description||'由 Folia 根据歌曲氛围生成的专属色彩与意境。')
    }else aiMemo.hidden=true

    for(const sw of $$('#swatches .swatch')){
      sw.setAttribute('aria-pressed',String((sw.dataset.accent||'')===(saved.accent||'')))
    }
    if(document.activeElement!==noteInput && noteInput.value!==saved.note) noteInput.value=saved.note
    const eqVal=saved.eqPreset?(EQ_LABELS[saved.eqPreset]||saved.eqPreset):'跟随全局声学'
    text('#dossier-eq-val',eqVal)
    $('#dossier-eq-clear').hidden=!saved.eqPreset
    updateLyricPlacement()
  }

  // ---- Folia 10-Band Equalizer Panel ----
  function readEq(){
    try { eqState=f.equalizer?.getState?.()||null } catch { eqState=null }
    if(!eqDraft && eqState?.gains) eqDraft=[...eqState.gains]
    if(openPopover==='eq') renderEq()
  }
  function buildEqSliders(){
    const hostEl=$('#eq-sliders')
    const bands=eqState?.bands?.length?eqState.bands:[32,64,125,250,500,1000,2000,4000,8000,16000].map(frequency=>({frequency}))
    const min=eqState?.minGain??-12, max=eqState?.maxGain??12
    hostEl.replaceChildren()
    bands.forEach((b,idx)=>{
      const col=document.createElement('div')
      col.className='eq-band'
      const val=document.createElement('span')
      val.className='eq-db'
      const trackEl=document.createElement('div')
      trackEl.className='eq-track'
      const fill=document.createElement('i')
      fill.className='eq-bar-fill'
      const knob=document.createElement('span')
      knob.className='eq-knob'
      trackEl.append(fill,knob)
      const hz=document.createElement('small')
      hz.textContent=fmtHz(b.frequency)
      col.append(val,trackEl,hz)

      const updateFromY=clientY=>{
        const r=trackEl.getBoundingClientRect()
        const ratio=Math.max(0,Math.min(1,1-(clientY-r.top)/Math.max(1,r.height)))
        const db=Math.round((min+ratio*(max-min))*2)/2
        if(!eqDraft) eqDraft=Array(bands.length).fill(0)
        eqDraft[idx]=db
        paintEqBand(col,db,min,max)
      }
      listen(trackEl,'pointerdown',e=>{
        e.preventDefault()
        trackEl.setPointerCapture(e.pointerId)
        updateFromY(e.clientY)
        const onMove=ev=>updateFromY(ev.clientY)
        const onUp=()=>{
          trackEl.removeEventListener('pointermove',onMove)
          trackEl.removeEventListener('pointerup',onUp)
          trackEl.removeEventListener('pointercancel',onUp)
          commitEqCurve()
        }
        trackEl.addEventListener('pointermove',onMove)
        trackEl.addEventListener('pointerup',onUp)
        trackEl.addEventListener('pointercancel',onUp)
      })
      hostEl.append(col)
    })
  }
  function paintEqBand(col,db,min,max){
    const pct=((db-min)/(max-min))*100
    const zeroPct=((0-min)/(max-min))*100
    const low=Math.min(pct,zeroPct), high=Math.max(pct,zeroPct)
    const fill=col.querySelector('.eq-bar-fill')
    const knob=col.querySelector('.eq-knob')
    fill.style.bottom=low+'%'
    fill.style.height=Math.max(1.5,high-low)+'%'
    knob.style.bottom=pct+'%'
    col.querySelector('.eq-db').textContent=(db>0?'+':'')+db.toFixed(0)
  }
  function commitEqCurve(){
    if(!eqDraft||!f.equalizer?.applyCurve) return
    try {
      const res=f.equalizer.applyCurve(eqDraft)
      if(res?.ok){
        eqState=res.state
        renderEq()
      }else if(res?.reason==='panel-open') message('宿主音效窗口正打开，关闭后可调整')
      else if(res?.reason==='rate-limited') message('调音过快，请稍候片刻')
    }catch(e){ message('音效调节不可用 · '+e.message) }
  }
  function renderEq(){
    if(!eqState) readEq()
    if(!$('#eq-sliders').children.length) buildEqSliders()
    const min=eqState?.minGain??-12, max=eqState?.maxGain??12
    const gains=eqState?.gains||eqDraft||Array(10).fill(0)
    eqDraft=[...gains]
    const cols=[...$$('#eq-sliders .eq-band')]
    cols.forEach((col,i)=>paintEqBand(col,gains[i]??0,min,max))
    const modeTag=eqState?.mode?.kind==='mod'?'CUSTOM CURVE':(eqState?.mode?.id?String(eqState.mode.id).toUpperCase():'ACOUSTIC EQ')
    text('#eq-state-tag',eqState?.enabled===false?'HOST EQ OFF':modeTag)
    const hint=$('#eq-hint')
    if(eqState && !eqState.enabled){
      hint.hidden=false
      hint.textContent='Folia 音效未开启，调整已保存，开启宿主音效后生效。'
    }else if(eqState && !eqState.hostPlaysAudio){
      hint.hidden=false
      hint.textContent='当前为外部播放源，音效将在宿主播放时生效。'
    }else hint.hidden=true

    const activeMode=eqState?.mode?.kind==='preset'?'preset:'+eqState.mode.id:eqState?.mode?.kind==='custom'?'custom:'+eqState.mode.id:''
    for(const btn of $$('#eq-presets button')){
      btn.setAttribute('aria-pressed',String(btn.dataset.eqMode===activeMode))
    }
    const saved=vault.getSong(activeKey())
    text('#eq-bind-song span',saved.eqPreset?`已记忆 · ${EQ_LABELS[saved.eqPreset]||saved.eqPreset}`:'为此曲记住当前预设')
  }
  function applySavedSongEq(k){
    if(!k || k===lastAutoEqKey || !f.equalizer?.setMode) return
    lastAutoEqKey=k
    const saved=vault.getSong(k)
    if(!saved.eqPreset) return
    const kind=saved.eqPreset.startsWith('custom')?'custom':'preset'
    try {
      const res=f.equalizer.setMode({kind,id:saved.eqPreset})
      if(res?.ok) eqState=res.state
    }catch{}
  }

  // ---- Selection, Navigation & Detail Dossier ----
  function choose(index,nav){
    if(index<0||index>=catalog.records.length)return
    selected=index
    scene?.select(index,nav)
    if(boot){
      scene.snapToArchive()
      entryTarget=null
    }
    const t=track(),loc=catalog.fileLocation(index)
    const empty=!t
    $('.empty').hidden=!empty
    $('.selected').hidden=empty||detail
    $('.step').hidden=empty
    if(empty){expand(false);applyMoodAndVaultUI();return}
    const n=no(t.item.index)
    const gliding=Boolean(scene?.isGliding)
    text('#number','RL / '+n)
    text('#total','OF '+String(snapshot.items.length).padStart(4,'0'))
    text('#lane',catalog.collections[loc.lane].name)
    text('#counter',n);text('#title',t.title);text('#artist',t.artist)
    if(gliding){
      glideUiDirty=true
      clearTimeout(artTimer)
      artTimer=setTimeout(()=>{if(!signal.aborted && !scene?.isGliding) artwork()},120)
      return
    }
    glideUiDirty=false
    clearTimeout(artTimer)
    text('#serial','RL / '+n)
    text('#name',t.title);text('#by',t.artist);text('#album',t.album||'未标注专辑')
    text('#origin',t.source.toUpperCase()+(t.duration?'　/　'+stamp(t.duration):''))
    artwork()
    applyMoodAndVaultUI()
  }
  function artwork(){
    const t=track()
    const url=t?.coverUrl || (t?.item.index===nowIndex?raw().cachedCoverUrl:'') || ''
    for(const img of [$('#art'),$('#jacket img')]){
      if((img.getAttribute('src')||'')===url)continue
      img.hidden=!url
      if(url)img.src=url
      else img.removeAttribute('src')
    }
  }
  click('jacket',()=>expand(true))
  for(const img of [$('#art'),$('#jacket img')])listen(img,'error',()=>{img.hidden=true})
  function navigate(axis,direction){
    if(!track()||boot||viewer?.isOpen)return
    const {lane,row}=catalog.fileLocation(selected)
    const files=catalog.columnFiles(axis==='row'?lane:lane+direction)
    const i=axis==='row'?wrap(row-12+direction,files.length):0
    choose(files[i],{axis,direction})
  }
  function expand(show){
    if(show)setPopover('')
    detail=!!(show&&track())
    $('.selected').hidden=!track()||detail
    $('.dossier').hidden=!detail
    lab.classList.toggle('detail',detail)
    scene?.setMode(detail?'detail':'archive')
    updateLyricPlacement()
    if(detail){artwork();applyMoodAndVaultUI()}
    else scan.clear()
    host.focus({preventScroll:true})
  }
  function refresh(){
    if(signal.aborted)return
    clearTimeout(refreshTimer)
    const before=track()
    try {snapshot=readQueue(pb,raw())}catch{
      if(!catalog.collections.length)catalog.update(collections([]))
      refreshTimer=setTimeout(refresh,500);return
    }
    const lists=collections(snapshot.items)
    if(scene)scene.setCollections(lists)
    else catalog.update(lists)
    nowIndex=snapshot.currentIndex
    const kept=before&&snapshot.items[before.item.index]
    choose(kept && key(kept.song)===key(before.item.song)?catalog.indexOf({collectionId:before.listId,trackId:before.id}):Math.max(0,nowIndex))
    if(mode==='search'&&searchTab==='queue')searchQueue()
  }
  const play=action(async()=>{
    const item=track()?.item
    if(!item)return
    if(snapshot.kind==='stage')return message('外部 Stage 播放期间暂不支持队列点播')
    if(!await playItem(f,snapshot,item)&&!signal.aborted){
      message('暂时无法点播，请检查队列或当前播放模式');refresh()
    }
  })
  function finishLaunchCleanup(){
    clearTimeout(launchTimer)
    launchState=null
    delete lab.dataset.launching
    launchVeil.hidden=true
    launchGlow.style.opacity='0'
    launchCaption.dataset.visible='false'
    scene?.resetLaunchTransition()
    updateLyricPlacement()
  }
  function cancelLaunch(){
    if(!launchState||launchState.dispatched)return
    launchState.cancelling=true
    launchCaption.dataset.visible='false'
    launchGlow.style.opacity='0'
    scene?.cancelLaunchTransition()
  }
  const launchPlay=action(async()=>{
    if(boot||viewer?.isOpen||launchState)return
    const cur=track()
    const item=cur?.item
    if(!item)return
    if(snapshot.kind==='stage')return message('外部 Stage 播放期间暂不支持队列点播')
    if(reduced||!scene||!ready) return play()
    setPopover('')
    if(mode)showDrawer('')
    scan.clear()
    launchState={item,snapshot,dispatched:false,cancelling:false}
    text('#launch-title',cur.title||'无标题')
    text('#launch-artist',cur.artist||'未知艺术家')
    const cover=cur.coverUrl || (cur.item.index===nowIndex?raw().cachedCoverUrl:'') || ''
    launchCover.hidden=!cover
    if(cover)launchCover.src=cover
    else launchCover.removeAttribute('src')
    launchGlow.style.opacity='0'
    launchCaption.dataset.visible='false'
    launchVeil.hidden=false
    lab.dataset.launching='true'
    updateLyricPlacement()
    scene.startLaunchTransition(detail)
  })

  // ---- Drawer: Queue Search + Cross-Source Omni Discovery + Synced Lyrics ----
  function refreshOmniProviders(){
    const box=$('#omni-providers')
    let providers=[]
    try { providers=(f.omni?.listProviders?.()||[]).filter(p=>p.supports?.search!==false) } catch {}
    box.replaceChildren()
    if(!providers.length){
      omniProvider=''
      return false
    }
    if(!providers.some(p=>p.providerId===omniProvider)){
      omniProvider=(providers.find(p=>p.selected)||providers[0]).providerId
    }
    for(const p of providers){
      const b=document.createElement('button')
      b.type='button'
      b.textContent=p.shortName||p.displayName||p.providerId
      b.title=p.displayName||p.providerId
      b.setAttribute('aria-pressed',String(p.providerId===omniProvider))
      b.onclick=()=>{
        omniProvider=p.providerId
        for(const x of box.children) x.setAttribute('aria-pressed',String(x===b))
        searchOmni()
      }
      box.append(b)
    }
    return true
  }
  function setSearchTab(tab){
    searchTab=tab
    for(const b of $$('#drawer-tabs button')) b.setAttribute('aria-pressed',String(b.dataset.searchTab===tab))
    const hasProviders=tab==='omni'?refreshOmniProviders():false
    $('#omni-providers').hidden=!(tab==='omni'&&hasProviders)
    input.placeholder=tab==='omni'?'全网发现：输入歌名或歌手，即搜即播':'检索队列中的歌曲 / 歌手 / 专辑'
    if(tab==='queue') searchQueue()
    else searchOmni()
    input.focus()
  }
  function showDrawer(kind){
    if(kind)setPopover('')
    mode=kind
    const open=!!kind
    drawer.dataset.open=String(open)
    drawer.dataset.mode=kind||''
    drawer.inert=!open
    backdrop.dataset.open=String(open)
    if(open) lab.dataset.drawer=kind
    else delete lab.dataset.drawer
    input.hidden=kind!=='search'
    const hasOmni=!!f.omni?.searchSongs
    $('#drawer-tabs').hidden=!(kind==='search'&&hasOmni)
    $('#omni-providers').hidden=true
    text('#caption',kind==='lyrics'?'同步歌词':'')
    results.replaceChildren()
    updateLyricPlacement()
    if(kind==='search'){
      input.value=''
      setSearchTab(searchTab==='omni'&&hasOmni?'omni':'queue')
    }else if(kind==='lyrics'){
      line=-1;displayLyrics(pb.getState().position,true)
    }else host.focus({preventScroll:true})
  }
  function row(label,fn,active=false,colorize=false){
    const el=document.createElement('button')
    el.className='lyric-row'
    if(colorize) renderHighlightedLyric(el,label,aiTheme?.wordColors,f.lyrics,!!prefs.dark)
    else el.textContent=label
    el.classList.toggle('active',active)
    el.onclick=fn
    results.append(el)
    return el
  }
  function trackRow(t,fn,active=false){
    const el=document.createElement('button')
    el.className='result-row'
    el.classList.toggle('active',active)
    const num=document.createElement('span')
    num.className='r-num'
    num.textContent=no(t.item.index)
    const main=document.createElement('span')
    main.className='r-main'
    const title=document.createElement('span')
    title.className='r-title'
    title.textContent=t.title
    const artist=document.createElement('span')
    artist.className='r-artist'
    artist.textContent=t.artist||t.album||''
    main.append(title,artist)
    el.append(num,main)
    el.onclick=fn
    results.append(el)
    return el
  }
  function searchQueue(){
    results.replaceChildren()
    const query=input.value.trim().toLowerCase()
    const allTracks=catalog.records.map(r=>r.track).filter(Boolean)
    const hits=allTracks.filter(t=>[t.title,t.artist,t.album,no(t.item.index)].some(v=>v.toLowerCase().includes(query)))
    let count=0
    function more(){
      for(const t of hits.slice(count,count+80)) trackRow(t,()=>{choose(t.item.index);showDrawer('');expand(true)},t.item.index===nowIndex)
      count+=80
      if(count<hits.length){const load=row('展开更多结果 ↓',()=>{load.remove();more()})}
    }
    more()
    if(!hits.length){
      const empty=document.createElement('div')
      empty.className='drawer-empty'
      empty.textContent='当前队列未找到匹配档案，可切到「全网发现」搜歌'
      results.append(empty)
    }
  }
  function searchOmni(){
    clearTimeout(omniTimer)
    omniAbort?.abort()
    const q=input.value.trim()
    results.replaceChildren()
    if(!q){
      const tip=document.createElement('div')
      tip.className='drawer-empty'
      tip.textContent='输入歌名或歌手，直接搜索在线音源并点播或插队'
      results.append(tip)
      return
    }
    const loading=document.createElement('div')
    loading.className='drawer-empty'
    loading.textContent='正在检索在线曲库…'
    results.append(loading)
    omniTimer=setTimeout(async()=>{
      omniAbort=new AbortController()
      try{
        const page=await f.omni.searchSongs(q,{providerId:omniProvider||undefined,limit:24,signal:omniAbort.signal})
        if(signal.aborted||mode!=='search'||searchTab!=='omni') return
        results.replaceChildren()
        const items=page?.items||[]
        if(!items.length){
          const empty=document.createElement('div')
          empty.className='drawer-empty'
          empty.textContent='未搜索到相关曲目'
          results.append(empty)
          return
        }
        for(const s of items){
          const wrapEl=document.createElement('div')
          wrapEl.className='omni-row'
          const info=document.createElement('button')
          info.type='button'
          info.className='omni-info'
          const title=document.createElement('span')
          title.className='r-title'
          title.textContent=s.title||'未知歌曲'
          const sub=document.createElement('span')
          sub.className='r-artist'
          sub.textContent=[s.artist,s.album].filter(Boolean).join(' · ')
          info.append(title,sub)
          info.onclick=action(async()=>{
            const ok=await pb.playSong(s)
            if(ok){message('正在播放 · '+s.title);showDrawer('')}
            else message('暂时无法播放该曲目')
          })
          const addBtn=document.createElement('button')
          addBtn.type='button'
          addBtn.className='omni-add'
          addBtn.title='加入播放队列'
          addBtn.innerHTML=ico.plus
          addBtn.onclick=action(()=>{
            const ok=pb.enqueue(s)
            message(ok?('已加入队列 · '+s.title):'无法加入队列')
          })
          wrapEl.append(info,addBtn)
          results.append(wrapEl)
        }
      }catch(e){
        if(signal.aborted||e?.name==='AbortError'||e?.code==='aborted') return
        results.replaceChildren()
        const err=document.createElement('div')
        err.className='drawer-empty'
        err.textContent='在线检索暂时不可用，请确认 Folia 音源已开启'
        results.append(err)
      }
    },300)
  }

  function updateLyricPlacement(){
    const cur=lines[line]
    const lyric=cur?.fullText?.trim()||''
    const onSpine=prefs.spineLyric===true && nowIndex>=0 && !!scene &&
      key(snapshot.items[nowIndex]?.song)===previousSong
    scene?.setSpineLyric(onSpine?lyric:'')
    const lyricBtn=$('#lyric')
    lyricBtn.classList.toggle('has-line',!!lyric)
    lyricBtn.title=cur?.translation || '点击查看完整歌词'
    if(lyric)renderHighlightedLyric(lyricBtn,lyric,aiTheme?.wordColors,f.lyrics,!!prefs.dark)
    else lyricBtn.textContent='同步歌词'
  }
  function displayLyrics(pos,force=false){
    let lo=0,hi=lines.length
    while(lo<hi){const m=(lo+hi)>>1;if(lines[m].startTime<=pos)lo=m+1;else hi=m}
    const i=lo-1
    if(!force&&i===line)return
    line=i
    updateLyricPlacement()

    if(mode!=='lyrics')return
    if(force){
      results.replaceChildren()
      for(const l of lines){
        const btn=document.createElement('button')
        btn.className='lyric-row'
        const mainSpan=document.createElement('span')
        mainSpan.className='l-main'
        renderHighlightedLyric(mainSpan,l.fullText,aiTheme?.wordColors,f.lyrics,!!prefs.dark)
        btn.append(mainSpan)
        if(l.translation){
          const subSpan=document.createElement('span')
          subSpan.className='l-trans'
          subSpan.textContent=l.translation
          btn.append(subSpan)
        }
        btn.onclick=action(()=>pb.seekToLyricTime(l.startTime))
        results.append(btn)
      }
      if(!lines.length){
        const empty=document.createElement('div')
        empty.className='drawer-empty'
        empty.textContent='Folia 暂无当前歌曲的歌词'
        results.append(empty)
      }
    }
    results.querySelector('.active')?.classList.remove('active')
    const el=results.children[line]
    el?.classList.add('active')
    if(el)results.scrollTo({top:el.offsetTop-results.clientHeight*.38,behavior:reduced?'instant':'smooth'})
  }

  // ---- Volume, Loop Mode & Interactive Progress Scrubbing ----
  function syncVolumeUI(v){
    const st=v||pb.getVolume?.()||{volume:1,muted:false}
    const pct=Math.round(Math.max(0,Math.min(1,st.volume??1))*100)
    if(document.activeElement!==volInput) volInput.value=String(pct)
    muteBtn.classList.toggle('is-muted',!!st.muted||pct===0)
    volInput.style.setProperty('--vol-pct',pct+'%')
  }
  function syncLoopUI(m){
    const cur=m||pb.getLoopMode?.()||'off'
    loopBtn.dataset.mode=cur
    loopBtn.title='循环模式：'+(LOOP_LABELS[cur]||cur)
    loopBtn.classList.toggle('is-on',cur!=='off')
  }
  function setBarVisual(ratio){
    const p=Math.max(0,Math.min(1,ratio))*100
    barFill.style.width=p+'%'
    barThumb.style.left=p+'%'
    barHit.setAttribute('aria-valuenow',String(Math.round(p)))
  }

  let lastLyricIndex=-1
  function sync(){
    const s=pb.getState(),current=key(s.song),changed=previousSong!==current
    if(changed){
      previousSong=current
      nowIndex=pb.getQueue({limit:1}).currentIndex
      if(nowIndex>=0 && nowIndex<snapshot.items.length)choose(nowIndex)
      lines=f.lyrics.getLines()
      line=-1
      readHostTheme()
      applySavedSongEq(playingKey())
    }
    const playing=s.state==='playing'
    currentDuration=s.duration||0
    const currentTrack=catalog.records[nowIndex]?.track
    const inLane=track()?.item.index===nowIndex
    scene?.setNowPlaying({id:String(nowIndex),listId:inLane?track().listId:(currentTrack?.listId||'queue'),title:s.song?.title||'',artist:s.song?.artist||'',album:s.song?.album||'',coverUrl:currentTrack?.coverUrl||raw().cachedCoverUrl||'',playing,progress:s.position,duration:s.duration})
    if(inLane)artwork()
    text('#now',s.song?.title||'未播放')
    $('#toggle').classList.toggle('is-playing',playing)
    $('#eq-viz').classList.toggle('is-playing',playing)
    text('#time',stamp(seeking?seekRatio*currentDuration:s.position)+' / '+stamp(currentDuration))
    const likeBtn=$('#like')
    likeBtn.classList.toggle('is-liked',!!s.liked)
    likeBtn.disabled=!s.canLike
    if(!seeking) setBarVisual(currentDuration?s.position/currentDuration:0)
    displayLyrics(signals.lyricTime?.()??s.position,changed||lastLyricIndex!==nowIndex)
    lastLyricIndex=nowIndex
    return playing
  }

  refresh()
  syncVolumeUI()
  syncLoopUI()
  readHostTheme()
  readEq()

  clean.push(f.events.on('playback.queueChanged',e=>{
    if(e.version && e.version===snapshot.version){nowIndex=e.currentIndex;tick=0;return}
    refresh()
  }))
  clean.push(f.events.on('lyrics.loaded',e=>{
    const state=pb.getState()
    if(e.song && key(e.song)!==key(state.song))return
    // Folia may deliver lyrics between songChanged and the next playback tick.
    if(key(state.song)!==previousSong){tick=0;return}
    lines=e.lines??[]
    displayLyrics(signals.lyricTime?.()??state.position,true)
  }))
  clean.push(f.events.on('playback.songChanged',()=>{tick=0}))
  clean.push(f.events.on('playback.failed',()=>message('Folia 无法播放这首歌，请检查音源')))
  clean.push(f.events.on('playback.volumeChanged',e=>syncVolumeUI(e)))
  clean.push(f.events.on('playback.loopModeChanged',e=>syncLoopUI(e?.mode)))
  clean.push(f.events.on('theme.changed',e=>{aiTheme=e?.theme||null;applyMoodAndVaultUI();if(line>=0)displayLyrics(pb.getState().position,true)}))
  clean.push(f.events.on('equalizer.changed',e=>{
    if(e?.state){eqState=e.state;eqDraft=[...eqState.gains];if(openPopover==='eq')renderEq()}
  }))

  // ---- Interactive Controls Wiring ----
  click('play',launchPlay);click('listen',launchPlay);click('detail',()=>expand(true));click('collapse',()=>expand(false))
  click('up',()=>navigate('row',-1));click('down',()=>navigate('row',1))
  click('prev',action(()=>pb.previous()));click('next',action(()=>pb.next()))
  click('toggle',action(()=>pb.toggle()));click('like',action(()=>{if(pb.getState().canLike)pb.toggleLike()}))
  click('loop',action(()=>{
    const cur=pb.getLoopMode?.()||'off'
    const next=LOOP_ORDER[(LOOP_ORDER.indexOf(cur)+1)%LOOP_ORDER.length]
    pb.setLoopMode(next)
    syncLoopUI(next)
    message('循环模式 · '+LOOP_LABELS[next],1800)
  }))
  click('shuffle',action(()=>{
    const ok=pb.shuffleQueue()
    message(ok?'已随机打乱当前播放队列':'当前模式暂不支持洗牌',2000)
  }))
  const openPlayerStage=action(()=>{f.ui.navigate('player')})
  click('stage-btn',openPlayerStage);click('stage-quick',openPlayerStage);click('dossier-stage',openPlayerStage)
  click('now',()=>{if(nowIndex>=0&&nowIndex<snapshot.items.length)choose(nowIndex)})
  click('find',()=>showDrawer('search'));click('lyric',()=>showDrawer('lyrics'))
  click('dismiss',()=>showDrawer(''));listen(backdrop,'click',()=>showDrawer(''))
  listen(input,'input',()=>searchTab==='omni'?searchOmni():searchQueue())
  for(const b of $$('#drawer-tabs button')) listen(b,'click',()=>setSearchTab(b.dataset.searchTab))

  // Volume controls
  click('mute',action(()=>{
    const cur=pb.getVolume()
    pb.setMuted(!cur.muted)
  }))
  listen(volInput,'input',()=>{
    const v=Number(volInput.value)/100
    volInput.style.setProperty('--vol-pct',volInput.value+'%')
    muteBtn.classList.toggle('is-muted',v===0)
    clearTimeout(volTimer)
    volTimer=setTimeout(()=>{try{pb.setVolume(v)}catch{}},110)
  })
  listen(volInput,'change',action(()=>{
    clearTimeout(volTimer)
    pb.setVolume(Number(volInput.value)/100)
  }))

  // Interactive seek bar
  const ratioOf=clientX=>{
    const r=barHit.getBoundingClientRect()
    return Math.max(0,Math.min(1,(clientX-r.left)/Math.max(1,r.width)))
  }
  listen(barHit,'pointermove',e=>{
    if(!currentDuration) return
    const ratio=ratioOf(e.clientX)
    barTip.hidden=false
    barTip.textContent=stamp(ratio*currentDuration)
    barTip.style.left=(ratio*100)+'%'
    if(seeking){
      seekRatio=ratio
      setBarVisual(ratio)
      text('#time',stamp(ratio*currentDuration)+' / '+stamp(currentDuration))
    }
  })
  listen(barHit,'pointerleave',()=>{if(!seeking)barTip.hidden=true})
  listen(barHit,'pointerdown',e=>{
    if(!currentDuration) return
    e.preventDefault()
    seeking=true
    barHit.setPointerCapture(e.pointerId)
    seekRatio=ratioOf(e.clientX)
    setBarVisual(seekRatio)
    barTip.hidden=false
    barTip.textContent=stamp(seekRatio*currentDuration)
    barTip.style.left=(seekRatio*100)+'%'
  })
  const finishSeek=e=>{
    if(!seeking) return
    seeking=false
    barTip.hidden=true
    const target=ratioOf(e.clientX)*currentDuration
    try {pb.seek(target)}catch(err){message('进度跳转失败 · '+err.message)}
    tick=0
  }
  listen(barHit,'pointerup',finishSeek)
  listen(barHit,'pointercancel',()=>{seeking=false;barTip.hidden=true})

  // Popovers (EQ & Settings)
  click('settings-btn',()=>setPopover(openPopover==='settings'?'':'settings'))
  click('eq-btn',()=>setPopover(openPopover==='eq'?'':'eq'))
  listen(lab,'pointerdown',e=>{
    if(openPopover&&!toolsWrap.contains(e.target))setPopover('')
  })
  listen($('#eq-presets'),'click',e=>{
    const btn=e.target.closest('[data-eq-mode]')
    if(!btn||!f.equalizer?.setMode) return
    const [kind,id]=btn.dataset.eqMode.split(':')
    try{
      const res=f.equalizer.setMode({kind,id})
      if(res?.ok){eqState=res.state;eqDraft=[...eqState.gains];renderEq()}
      else if(res?.reason==='panel-open') message('请先关闭宿主音效窗口')
      else if(res?.reason==='rate-limited') message('切换过快，请稍候')
    }catch(err){message('音效切换失败 · '+err.message)}
  })
  click('eq-reset',()=>{
    try{
      f.equalizer?.releaseCurve?.()
      f.equalizer?.setMode?.({kind:'preset',id:'flat'})
      readEq()
      renderEq()
      message('已恢复原声均衡',1600)
    }catch{}
  })
  click('eq-bind-song',()=>{
    const k=activeKey()
    if(!k) return
    const curId=eqState?.mode?.kind==='preset'||eqState?.mode?.kind==='custom'?eqState.mode.id:'flat'
    vault.patchSong(k,{eqPreset:curId})
    applyMoodAndVaultUI()
    renderEq()
    message(`已为「${track()?.title}」记住音效：${EQ_LABELS[curId]||curId}`,2200)
  })
  listen($('#swatches'),'click',e=>{
    const sw=e.target.closest('.swatch')
    if(!sw) return
    const k=activeKey()
    if(!k) return
    vault.patchSong(k,{accent:sw.dataset.accent||''})
    applyMoodAndVaultUI()
  })
  listen(noteInput,'input',()=>{
    const k=activeKey()
    if(!k) return
    vault.patchSong(k,{note:noteInput.value})
    applyMoodAndVaultUI()
  })
  click('dossier-eq-clear',()=>{
    const k=activeKey()
    if(!k) return
    vault.patchSong(k,{eqPreset:''})
    applyMoodAndVaultUI()
    message('已取消此曲的专属音效记忆',1800)
  })

  function theme(){
    lab.classList.toggle('night',prefs.dark);host.classList.toggle('is-dark',prefs.dark)
    text('#theme .theme-label',prefs.dark?'亮色':'暗色');scene?.setTheme(prefs.dark,reduced);viewer?.setTheme(+prefs.dark)
    applyMoodAndVaultUI()
  }
  click('theme',()=>{prefs.dark=!prefs.dark;vault.savePrefs(prefs);theme()})
  lab.dataset.font=prefs.typeface||'lab'
  syncPrefButtons()
  listen(settingsPanel,'click',e=>{
    const btn=e.target.closest('[data-pref]')
    if(!btn)return
    const {pref,value}=btn.dataset
    if(pref==='typeface'){
      lab.dataset.font=prefs.typeface=value
    }else if(pref==='quality'){
      prefs.quality=value
      scene?.setQuality(qualityPresets[prefs.quality]);viewer?.setQuality(qualityPresets[prefs.quality])
    }else if(pref==='rhythm'){
      prefs.rhythm=value
      if(prefs.rhythm!=='off')scene?.setRhythmStyle(prefs.rhythm)
    }else if(pref==='ambient'){
      prefs.ambient=value==='on'
      applyMotion()
    }else if(pref==='adaptiveColor'){
      prefs.adaptiveColor=value==='on'
      applyMoodAndVaultUI()
    }else if(pref==='spineLyric'){
      prefs.spineLyric=value==='on'
      updateLyricPlacement()
    }else if(pref==='entrance'){
      prefs.entrance=value
      vault.savePrefs(prefs)
      syncPrefButtons()
      setPopover('')
      if(ready&&!reduced&&track())intro()
      return
    }
    vault.savePrefs(prefs)
    syncPrefButtons()
  })
  click('study',action(()=>{
    if(!ready||!track())return
    setPopover('')
    scene.finishDecryption()
    viewer??=new ModelViewer(lab,()=>host.focus())
    viewer.setQuality(qualityPresets[prefs.quality]);viewer.setTheme(+prefs.dark)
    viewer.setAccentColor(getComputedStyle(lab).getPropertyValue('--accent').trim())
    viewer.open(no(track().item.index),track().title,()=>scene.createAssemblyModel(),reduced)
  }))

  const opening=$('.opening'),openingBg=$('.opening-bg svg'),stage=$('.rhine-startup-stage')
  function resize(){
    if(!host.clientWidth||!host.clientHeight)return
    scene?.resize();viewer?.resize()
    stageScale=Math.min(host.clientWidth/1920,host.clientHeight/1080)
    stage.style.transform='translate(-50%,-50%) scale('+stageScale+')'
  }
  function intro(){
    if(!ready)return
    clearTimeout(hudTimer)
    setPopover('');showDrawer('');expand(false);opening.hidden=false;stage.innerHTML=openingMarkup
    boot=new BootSequence(stage);bootStart=performance.now()/1000
    const t=track()
    if(t){
      const coverUrl=t.coverUrl || (t.item.index===nowIndex?raw().cachedCoverUrl:'') || ''
      boot.setMedia({title:t.title,artist:t.artist,coverUrl})
    }
    arrivalTime=-1;entryTarget=null
    lab.dataset.intro='boot'
    opening.style.opacity='1'
    opening.style.filter=''
    stage.style.transform='translate(-50%,-50%) scale('+stageScale+')'
    host.inert=true;scene.snapToArchive();boot.update(0);$('#skip').focus();prefs.boot=false
    updateLyricPlacement()
  }
  function skip(seamless=false){
    if(!boot)return
    clearTimeout(hudTimer)
    scene?.flushSpines()
    boot=null;opening.hidden=true;opening.style.filter='';stage.replaceChildren();host.inert=false
    const target=entryTarget
    entryTarget=null
    if(target)scene.onSelect(selected,target)
    if(seamless&&prefs.entrance==='sea'&&track()){
      lab.dataset.intro='arrive'
      hudTimer=setTimeout(()=>{delete lab.dataset.intro;updateLyricPlacement()},1750)
    }else{
      delete lab.dataset.intro
      updateLyricPlacement()
    }
    host.focus({preventScroll:true})
  }
  click('brand',intro);click('skip',()=>skip(false))
  listen(lab,'keydown',e=>{
    if(viewer?.isOpen||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
    const inField=e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'
    if(e.key==='Escape'){
      if(boot)skip(false);else if(launchState)cancelLaunch();else if(openPopover)setPopover('');else if(mode)showDrawer('');else if(detail)expand(false);else return
    } else if(boot||launchState||mode||inField)return
    else if(e.key==='/' )showDrawer('search')
    else if(e.key.startsWith('Arrow'))navigate(['ArrowLeft','ArrowRight'].includes(e.key)?'lane':'row',['ArrowUp','ArrowLeft'].includes(e.key)?-1:1)
    else if(e.target.tagName==='BUTTON')return
    else if(e.key==='Enter'&&!e.repeat)launchPlay()
    else if(e.key===' '&&!e.repeat)pb.toggle()
    else return
    e.preventDefault();e.stopPropagation()
  })

  let playing=false
  let lastAudioCheck=0
  const vizSmooth=new Float32Array(8)
  function animate(ms){
    if(signal.aborted||document.hidden)return
    const t=ms/1000,dt=Math.min(.1,t-last||.016)
    last=t
    if(ms>tick){playing=sync();tick=ms+180}
    try{
      if(boot){
        const elapsed=t-bootStart
        if(arrivalTime<0){
          // Gently paint at most 2 finished cover thumbnails per frame (<0.4ms) behind the opening veil.
          scene.stepPreload(2)
        }
        if(arrivalTime<0&&elapsed>=BOOT_DURATION){
          arrivalTime=0
          scene.flushSpines()
          if(track()&&prefs.entrance==='click')entryTarget=scene.stageUpperRightClick()
          if(track()&&prefs.entrance==='sea')scene.startArrivalWave()
        }else if(arrivalTime>=0)arrivalTime+=Math.max(0,Math.min(dt,.05))
        const opacity=welcomeOpacity(arrivalTime)
        const dissolve=1-opacity
        boot.update(Math.min(elapsed,BOOT_DURATION))
        openingBg.style.transform=`translate3d(${Math.sin(elapsed*.32)*14}px,${-elapsed*3.8}px,0) scale(${1.04+dissolve*.03})`
        stage.style.transform=`translate3d(-50%,-50%,0) scale(${stageScale*(1+dissolve*.028)})`
        opening.style.opacity=String(opacity)
        if(opacity===0)skip(true)
        // Only render the underlying 3D archive once the opaque opening veil actually begins dissolving.
        if(arrivalTime>=0) scene.update(t)
      }else if(viewer?.isOpen){
        const active=playing&&!reduced&&prefs.rhythm!=='off'
        const fft=active&&signals.spectrum?.()
        if(fft?.length){
          fillBands(fft,samples)
          envelope.ingest(samples,t)
        }
        const bands=envelope.update(dt,t,active)
        viewer.setPlaybackState(playing,Math.min(1,bands.low*.72+bands.mid*.45))
        viewer.update(t)
      }else if(ready){
        const active=playing&&!reduced&&prefs.rhythm!=='off'
        const fft=active&&signals.spectrum?.()
        if(fft?.length){
          fillBands(fft,samples)
          envelope.ingest(samples,t)
        }
        const bands=envelope.update(dt,t,active)
        if(t-lastAudioCheck>.5){
          lastAudioCheck=t
          host.dataset.spectrum=String(Math.round(bands.activity*100))
        }
        // Subtle live 8-bar oscilloscope in transport bar
        for(let i=0;i<8;i++){
          const target=playing?(fft?.length?Math.min(1,(samples[i*6]||0)*1.35+.12):(.18+.22*(.5+.5*Math.sin(t*4.2+i*.9)))):.12
          vizSmooth[i]+=(target-vizSmooth[i])*(1-Math.exp(-dt*14))
          eqVizBars[i].style.transform=`scaleY(${Math.max(.12,vizSmooth[i]).toFixed(3)})`
        }
        const moodScale=intensityInfo(aiTheme?.animationIntensity).rhythmScale
        scene.setPlayfield(active,bands,moodScale,0,null,true)
        scene.update(t)
        const nowGliding=scene.isGliding
        if(wasGliding && !nowGliding && glideUiDirty){
          glideUiDirty=false
          clearTimeout(artTimer)
          const cur=track()
          if(cur){
            const n=no(cur.item.index)
            text('#serial','RL / '+n)
            text('#name',cur.title);text('#by',cur.artist);text('#album',cur.album||'未标注专辑')
            text('#origin',cur.source.toUpperCase()+(cur.duration?'　/　'+stamp(cur.duration):''))
            artwork()
            applyMoodAndVaultUI()
          }
        }
        wasGliding=nowGliding
        if(launchState){
          const lp=scene.getLaunchProgress()
          if(!lp.active){
            finishLaunchCleanup()
          }else{
            launchGlow.style.opacity=String(lp.veil)
            launchCaption.dataset.visible=String(!lp.cancelling && lp.progress>.1 && lp.progress<.96)
            if(lp.done && !launchState.dispatched){
              launchState.dispatched=true
              const pending=launchState
              void playItem(f,pending.snapshot,pending.item).then(ok=>{
                if(signal.aborted)return
                if(!ok){
                  finishLaunchCleanup()
                  message('暂时无法点播，请检查队列或当前播放模式')
                  refresh()
                }else{
                  // Reset the disassembled cassette after Folia switches to the fullscreen player so returning is pristine.
                  launchTimer=setTimeout(()=>{
                    if(!signal.aborted) finishLaunchCleanup()
                  },480)
                }
              }).catch(()=>{
                if(!signal.aborted) finishLaunchCleanup()
              })
            }
          }
        }
        if(detail && !launchState){
          const d=scene.decryptionFrame
          scan.render(d,(x,y)=>scene.projectCard(x,y),false,!reduced)
          text('#phase',d.clarity>.99?'DECRYPTED　/　已解密':'DECRYPTING　/　'+Math.round(d.clarity*100)+'%')
          $('.dossier').style.opacity=String(scene.detailVisibility)
        }
      }
    }catch(error){
      if(boot)skip(false)
      else {ready=false;viewer?.dispose();viewer=null;scene?.dispose();scene=null}
      message('三维渲染异常，仍可检索和点歌',0);f.log.error('RhineLab',String(error))
    }
    frame=requestAnimationFrame(animate)
  }
  listen(document,'visibilitychange',()=>{
    cancelAnimationFrame(frame)
    if(!document.hidden){
      if(launchState?.dispatched) finishLaunchCleanup()
      frame=requestAnimationFrame(animate)
    }
  })
  host.focus()
  try{
    scene=new ArchiveScene(host,undefined,false,'baseline',catalog)
    applyMotion()
    scene.setTheme(prefs.dark,true);theme()
    scene.onSelect=(i,cell)=>choose(i,cell?{cell}:undefined)
    scene.onNavigate=navigate
    scene.onPlay=(i,cell)=>{choose(i,{cell});launchPlay()}
    scene.setMode('archive')
    if(prefs.rhythm!=='off')scene.setRhythmStyle(prefs.rhythm)
    choose(selected);playing=sync()
    await scene.load()
    if(signal.aborted)return
    scene.setQuality(qualityPresets[prefs.quality])
    observer=new ResizeObserver(resize);observer.observe(host);resize()
    scene.warmUp()
    ready=true;message('')
    if(prefs.boot&&!reduced)intro()
    else scene.snapToArchive()
    scene.update(performance.now()/1000)
  }catch(error){
    if(signal.aborted)return
    f.log.error('RhineLab',String(error));scene?.dispose();scene=null;ready=false
    message('三维场景不可用 · '+error.message,0)
  }
  lab.style.visibility=''
  ;(boot?$('#skip'):host).focus({preventScroll:true})
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(animate)
}
