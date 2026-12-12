import test from 'node:test'
import assert from 'node:assert/strict'
import {fillBands} from '../src/spectrum.mjs'
import activate from '../src/client.mjs'

test('频谱保留第 11 个频点与末尾最高频，复用的双声道缓存不残留上帧信号',()=>{
  const samples=new Float32Array(128), fft=new Uint8Array(1024)
  fft[11]=226
  fft[1023]=255
  fillBands(fft,samples)
  assert.ok(samples[0]>.88)
  assert.equal(samples[63],1)
  assert.deepEqual(samples.slice(0,64),samples.slice(64))
  fillBands(fft.fill(0),samples)
  assert.ok(!samples.some(Boolean))
})
test('首页启动只自动打开一次，保留手动入口，卸载会取消尚未触发的自动进入',t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const opened=[]
  let page,cmd
  const api={env:{context:'main'},registries:{
    homeTabs:{register:x=>page=x},commands:{register:x=>cmd=x}
  },ui:{openHomeTab:id=>opened.push(id)}}
  const stop=activate(api)
  t.mock.timers.tick(500)
  assert.deepEqual(opened,[page.id])
  t.mock.timers.tick(60000)
  assert.equal(opened.length,1)
  cmd.run()
  assert.equal(opened.length,2)
  stop()
  activate(api)()
  t.mock.timers.tick(1000)
  assert.equal(opened.length,2)
  assert.equal(activate({env:{context:'export'}}),undefined)
})

import {startingCell,welcomeOpacity,arrivalWave,waveClock,waveDuration,waveDistance,waveTravel} from '../src/startup/arrival.mjs'
test('右上角单击的相对位移准确落到原目标，包括跨专辑和队列边界',()=>{
  for(const target of [{lane:2,row:12},{lane:-1,row:536},{lane:5,row:-18}]){
    for(const [dx,dz] of [[2,5],[1,-3],[0,8]]){
      const from=startingCell(target,{lane:target.lane+dx,row:target.row+dz})
      assert.deepEqual({lane:from.lane+dx,row:from.row+dz},target)
    }
    assert.equal(startingCell(target,null),null)
    assert.equal(startingCell(target,target),null)
  }
})
test('欢迎界面连续淡出且不会重新变亮',()=>{
  let opacity=1
  for(let i=-20;i<200;i++){
    const p=welcomeOpacity(i/120)
    assert.ok(p<=opacity && p>=0)
    opacity=p
  }
  assert.equal(opacity,0)
})

test('海浪从屏幕右侧宽柔掠过多列，收尾无残余位移',()=>{
  for(const lane of [-1,0,1]){
    let peakTimePrev=-1
    for(const row of [6,0,-6]){
      let best=0,bestT=0
      for(let i=1;i<380;i++){
        const t=i/100
        const h=arrivalWave(t,row,lane)
        if(h>best){best=h;bestT=t}
      }
      assert.ok(best>0.85 && best<1.45,'波峰柔和有层次')
      assert.ok(bestT>peakTimePrev,'波峰沿行序依次掠过')
      assert.equal(arrivalWave(0,row,lane),0)
      assert.equal(arrivalWave(waveDuration,row,lane),0)
      peakTimePrev=bestT
    }
  }
})

test('海浪期间全阵列舒缓滑行并单调回到真实轨道',()=>{
  assert.equal(waveTravel(0),waveDistance)
  assert.ok(waveDuration>=3.5,'进场总时长足够从容')
  let last=waveDistance
  for(let i=0;i<=400;i++){
    const travel=waveTravel((i/400)*waveDuration)
    assert.ok(travel<=last+1e-12 && travel>=0)
    last=travel
  }
  assert.equal(waveTravel(waveDuration),0)
  assert.equal(last,0)
})

test('卡片进场起步柔和、中段从容、后半段持续绵长减速至零无刹停或反弹',()=>{
  const startSpeed=(waveTravel(0)-waveTravel(.05))/.05
  const midSpeed=(waveTravel(1.3)-waveTravel(1.35))/.05
  assert.ok(startSpeed<midSpeed*0.1,'起步应柔和加速')
  assert.ok(midSpeed<12,'巡航速度克制优雅不急冲')
  let speed=Infinity
  for(let i=160;i<380;i++){
    const next=(waveTravel(i/100)-waveTravel((i+1)/100))*100
    assert.ok(next>=0 && next<=speed+1e-9)
    speed=next
  }
  assert.ok(speed<.0005)
  assert.equal(waveClock(waveDuration),1.66)
})

import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import vm from 'node:vm'
const require=createRequire(import.meta.url)

test('静置微起伏平滑连续、有界克制，且相邻卡片带有柔和波浪相位差',()=>{
  const {transformSync}=require('esbuild')
  const src=transformSync(readFileSync(new URL('../src/scene/motion.ts',import.meta.url),'utf8'),{loader:'ts',format:'cjs',target:'es2022'}).code
  const mod={exports:{}}
  vm.runInNewContext(src,{module:mod,exports:mod.exports})
  const {idleWave}=mod.exports
  let min=Infinity,max=-Infinity,maxStep=0
  let prev=idleWave(12,2,0)
  for(let i=1;i<=400;i++){
    const v=idleWave(12,2,i*0.05)
    min=Math.min(min,v);max=Math.max(max,v)
    maxStep=Math.max(maxStep,Math.abs(v-prev))
    prev=v
  }
  assert.ok(max>0.12 && min<-0.12,'起伏幅度应清晰可见')
  assert.ok(max<=0.2 && min>=-0.2,'起伏幅度应克制柔和不晃眼')
  assert.ok(maxStep<0.02,'每 50ms 变化量应平滑连续无跳变')
  assert.notEqual(idleWave(12,2,1.5),idleWave(13,2,1.5),'相邻行应有相位差')
  assert.notEqual(idleWave(12,2,1.5),idleWave(12,3,1.5),'相邻列应有相位差')
})

import {songKey,refineAccent,resolveMoodAccent,ArchiveVault,intensityInfo} from '../src/personalize.mjs'

test('单曲身份键、AI 意境色校正与优先级稳定可靠',()=>{
  assert.equal(songKey({source:'netease',id:12345,title:'A'}),'netease:12345')
  assert.equal(songKey({source:'local',title:'夜航记录',artist:'Orbit'}),'local::夜航记录::Orbit')
  // 极端亮黄/极暗黑都应校正为清晰柔和的可用色
  assert.match(refineAccent('#ffff00',false),/^#[0-9a-f]{6}$/)
  assert.match(refineAccent('#080808',true),/^#[0-9a-f]{6}$/)
  const custom=resolveMoodAccent({customAccent:'#2e7d9b',aiTheme:{accentColor:'#b84a5e'},adaptive:true,dark:false})
  const aiOnly=resolveMoodAccent({customAccent:'',aiTheme:{accentColor:'#b84a5e'},adaptive:true,dark:false})
  const classic=resolveMoodAccent({customAccent:'',aiTheme:{accentColor:'#b84a5e'},adaptive:false,dark:false})
  assert.notEqual(custom.accent,aiOnly.accent,'单曲自定义色卡应优先于 AI 主题色')
  assert.notEqual(aiOnly.accent,classic.accent,'关闭一歌一色时应回到经典莱茵橙')
  assert.ok(intensityInfo('calm').rhythmScale < intensityInfo('chaotic').rhythmScale)
})

test('ArchiveVault 可持久化读取与清理单曲私人备注和音效记忆',async t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const mem=new Map()
  const storage={get:async k=>mem.get(k),set:async(k,v)=>mem.set(k,structuredClone(v))}
  const v1=new ArchiveVault(storage)
  v1.patchSong('local:1',{note:'深夜循环',accent:'#3d7a5c',eqPreset:'vocal'})
  v1.savePrefs({dark:true,quality:'ultra',rhythm:'wave',entrance:'sea',typeface:'book',ambient:true,adaptiveColor:true,spineLyric:true})
  t.mock.timers.tick(500)
  const v2=new ArchiveVault(storage)
  const loadedPrefs={dark:false,quality:'high'}
  await v2.load(loadedPrefs)
  assert.equal(loadedPrefs.dark,true)
  assert.equal(loadedPrefs.typeface,'book')
  assert.equal(loadedPrefs.spineLyric,true)
  assert.deepEqual(v2.getSong('local:1'),{note:'深夜循环',mood:'',accent:'#3d7a5c',eqPreset:'vocal'})
  v2.patchSong('local:1',{note:'',accent:'',eqPreset:''})
  assert.equal(v2.getSong('local:1').note,'')
  v1.dispose();v2.dispose()
})

test('旧版的默认浮层开关不会自动启用顶边印字，手动开关后保留选择',async t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const saved={prefs:{dark:true,typeface:'book',floatingLyric:true}}
  const vault=new ArchiveVault({get:async key=>saved[key],set:async(key,value)=>{saved[key]=value}})
  const prefs={spineLyric:false}
  await vault.load(prefs)
  assert.deepEqual(prefs,{spineLyric:false,dark:true,typeface:'book'})
  for(const enabled of [true,false]){
    vault.savePrefs({...prefs,spineLyric:enabled})
    t.mock.timers.tick(500)
    const reloaded={}
    await vault.load(reloaded)
    assert.equal(reloaded.spineLyric,enabled)
    assert.equal(reloaded.typeface,'book')
  }
  vault.dispose()
})

test('精密齿轮机芯按 2:1 反向啮合运转，带平滑阻尼加减速并遵守减少动效设置',()=>{
  const {transformSync}=require('esbuild')
  const THREE=require('three')
  const src=transformSync(readFileSync(new URL('../src/scene/cassette-mechanism.ts',import.meta.url),'utf8'),{loader:'ts',format:'cjs',target:'es2022'}).code
  const mod={exports:{}}
  vm.runInNewContext(src,{module:mod,exports:mod.exports,require:id=>id==='three'?THREE:require(id)})
  const {CassetteMechanism}=mod.exports
  const mech=new CassetteMechanism()
  assert.equal(mech.root.userData.assemblyPart,'optical-core')
  assert.ok(mech.root.children.length>=7,'应包含主齿轮、内轮、刻度环、光学弧、轴承与副齿轮')
  for(let i=0;i<30;i++) mech.update(0.05,{active:true,playing:true,clarity:1,energy:0.4,dark:0,reduced:false,accentHex:'#2e7d9b'})
  const mainZ=mech.root.children[0].rotation.z
  const subZ=mech.root.children[6].rotation.z
  assert.ok(mainZ < -0.2,'主齿轮应顺时针运转')
  assert.ok(Math.abs(subZ + mainZ*2) < 1e-6,'副齿轮应保持精确 2:1 反向齿比')
  const mechReduced=new CassetteMechanism()
  mechReduced.update(0.05,{active:true,playing:true,clarity:1,energy:0.8,dark:1,reduced:true})
  assert.equal(mechReduced.root.children[0].rotation.z,0,'减少动态效果时应保持静止')
})

test('CardAppearance 处理包含齿轮机芯分组的档案盒时全程不崩溃且材质遍历安全',()=>{
  const {buildSync}=require('esbuild')
  const {fileURLToPath}=require('node:url')
  const THREE=require('three')
  const loadTs=rel=>{
    const out=buildSync({
      entryPoints:[fileURLToPath(new URL(rel,import.meta.url))],
      bundle:true,write:false,format:'cjs',platform:'node',target:'es2022',external:['three'],
    })
    const mod={exports:{}}
    vm.runInNewContext(out.outputFiles[0].text,{module:mod,exports:mod.exports,require:id=>id==='three'?THREE:require(id)})
    return mod.exports
  }
  const {CardAppearance}=loadTs('../src/scene/appearance.ts')
  const {CassetteMechanism}=loadTs('../src/scene/cassette-mechanism.ts')
  const appearance=new CardAppearance()
  const high=new THREE.MeshPhysicalMaterial({color:'#e8e0d2',roughness:0.3,metalness:0,transmission:0.6,thickness:0.2})
  const low=new THREE.MeshPhysicalMaterial({color:'#dfd8c8',roughness:0.8,metalness:0,transmission:0,thickness:0})
  appearance.register('Frosted_Polymer',high,low)
  const model=new THREE.Group()
  const shell=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),high.clone())
  shell.userData.surface='Frosted_Polymer'
  const label=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true}))
  const mech=new CassetteMechanism()
  model.add(shell,label,mech.root)

  assert.doesNotThrow(()=>{
    appearance.prepare(model)
    appearance.apply(model,0)
    appearance.apply(model,0.5)
    appearance.apply(model,1)
    appearance.setClarity(model,0.85)
    appearance.setTheme(model,1,0.5)
    model.traverse(obj=>{
      if(!(obj instanceof THREE.Mesh)) return
      const mat=obj.material
      assert.ok(mat && typeof mat.uuid==='string','每个 Mesh 都应有合法材质')
      assert.equal(typeof mat.opacity,'number')
      assert.ok(mat.color && typeof mat.color.r==='number','每个 Mesh 材质都应带 color 供 renderState 采样')
    })
    appearance.dispose(model)
  })
  appearance.disposeSources()
})

test('长按拖拽起滑零跳变、惯性滑行修长丝滑并平稳收敛到整数卡片',()=>{
  const {transformSync}=require('esbuild')
  const src=transformSync(readFileSync(new URL('../src/scene/archive-drag.ts',import.meta.url),'utf8'),{loader:'ts',format:'cjs',target:'es2022'}).code
  const mod={exports:{}}
  vm.runInNewContext(src,{module:mod,exports:mod.exports})
  const {ArchiveDrag,ArchivePlaneMomentum}=mod.exports
  const drag=new ArchiveDrag()
  const proj={lane:{x:120,y:0},row:{x:0,y:60}}
  drag.start(100,100,proj,0)
  // 跨过 10px 激活阈值瞬间应重锚为 0，不能突然跳出 10px
  drag.move(100,112,16)
  assert.equal(drag.active,true)
  assert.equal(drag.value.lane,0,'起滑激活瞬间横向位移应从 0 起步，避免咯噔跳变')
  assert.equal(drag.value.row,0,'起滑激活瞬间纵向位移应从 0 起步，避免咯噔跳变')
  drag.move(100,142,32)
  assert.ok(Math.abs(drag.value.row-0.5)<1e-6,'后续滑动应连续精准跟手')
  drag.move(100,202,48)
  const vel=drag.releaseVelocity(56,false)
  assert.ok(vel.row>10 && vel.row<=34,'甩动释放速度应流畅且有安全上限')
  const momentum=new ArchivePlaneMomentum({lane:0,row:1.5},vel)
  assert.equal(momentum.phase,'coasting')
  let prevRow=momentum.value.row
  let overshot=false
  for(let i=0;i<240;i++){
    momentum.step(1/60)
    if(momentum.value.row < prevRow - 1e-4) overshot=true
    prevRow=momentum.value.row
    if(momentum.phase==='idle') break
  }
  assert.equal(momentum.phase,'idle','惯性滑行应在合理时间内平滑停稳')
  assert.equal(overshot,false,'正向滑行与吸附落位应平滑单调无反向反弹')
  assert.equal(momentum.value.row,Math.round(momentum.value.row),'最终应精确落位在整数格上')
})

test('双击启封拆解转场曲线按「抬升变透 → 六层拆解侧转 → 镜头推进溶入」顺序单调平滑演进',()=>{
  const {transformSync}=require('esbuild')
  const src=transformSync(readFileSync(new URL('../src/scene/motion.ts',import.meta.url),'utf8'),{loader:'ts',format:'cjs',target:'es2022'}).code
  const mod={exports:{}}
  vm.runInNewContext(src,{module:mod,exports:mod.exports})
  const {launchTransitionCurves,LAUNCH_DURATION,LAUNCH_DURATION_DETAIL}=mod.exports
  assert.ok(LAUNCH_DURATION>=1.2 && LAUNCH_DURATION<=1.6,'正常拆解转场时长应优雅不拖沓')
  assert.ok(LAUNCH_DURATION_DETAIL<LAUNCH_DURATION,'详情态双击应跳过初始抬升更干脆')
  const c0=launchTransitionCurves(0,false)
  const cMid=launchTransitionCurves(0.55,false)
  const cEnd=launchTransitionCurves(1,false)
  assert.equal(c0.rise,0);assert.equal(c0.spread,0);assert.equal(c0.veil,0)
  assert.ok(cMid.rise>0.95 && cMid.clarity>0.95,'中段应已完成抬升与玻璃通透')
  assert.ok(cMid.spread>0.35 && cMid.spread<0.95,'中段六层拆解应处于优雅展开过程')
  assert.equal(cMid.veil,0,'拆解中段遮罩应保持全透明不挡卡片拆解秀')
  assert.equal(cEnd.spread,1);assert.equal(cEnd.veil,1);assert.equal(cEnd.zoom,1)
  // 校验所有通道在 0..1 内严格单调非减
  let prev=c0
  for(let i=1;i<=50;i++){
    const cur=launchTransitionCurves(i/50,false)
    for(const k of ['rise','clarity','spread','yaw','zoom','veil','mechBoost']){
      assert.ok(cur[k]>=prev[k]-1e-9,`曲线 ${k} 应单调平滑`)
    }
    prev=cur
  }
  const cd0=launchTransitionCurves(0,true)
  assert.equal(cd0.rise,1,'详情态启封起始就处于高位')
  assert.equal(cd0.clarity,1,'详情态启封起始玻璃已清透')
})

function spineFixture(){
  const {buildSync}=require('esbuild')
  const {fileURLToPath}=require('node:url')
  const THREE=require('three')
  const out=buildSync({
    entryPoints:[fileURLToPath(new URL('../src/scene/spines.ts',import.meta.url))],
    bundle:true,write:false,format:'cjs',platform:'node',target:'es2022',external:['three'],
  })
  const mod={exports:{}},texts=[],images=[],clears=[]
  const ctx={
    clearRect(...args){clears.push(args)},fillRect(){},drawImage(...args){images.push(args)},save(){},restore(){},
    beginPath(){},moveTo(){},arcTo(){},closePath(){},stroke(){},clip(){},
    createLinearGradient:()=>({addColorStop(){}}),
    measureText:s=>({width:s.length*12}),
    fillText(t,x){texts.push({t,x})},
  }
  const document={createElement:()=>({getContext:()=>ctx})}
  vm.runInNewContext(out.outputFiles[0].text,{module:mod,exports:mod.exports,require,document,performance})
  return {THREE,...mod.exports,ctx,texts,images,clears}
}

test('顶边左侧保留编号歌名，右侧歌词靠右对齐，长句不挤压歌名',()=>{
  const {drawTopSpineCanvas,ctx,texts,images}=spineFixture()
  const opts={id:'4',title:'很长的测试歌曲标题'.repeat(8),dark:false}
  drawTopSpineCanvas(ctx,0,0,416,32,opts)
  assert.equal(texts.length,2)
  assert.equal(texts[0].t,'005')
  assert.ok(texts[1].t.endsWith('…'))
  const full=texts[1].t
  texts.length=0
  drawTopSpineCanvas(ctx,0,0,416,32,{...opts,lyric:'远方的灯火渐渐亮起'.repeat(5)})
  const [idx,title,lyric]=texts.sort((a,b)=>a.x-b.x)
  assert.equal(idx.t,'005')
  assert.ok(title.t.length<full.length && title.t.endsWith('…'))
  assert.ok(lyric.t.startsWith('远方') && lyric.t.endsWith('…'))
  assert.ok(title.x+ctx.measureText(title.t).width<lyric.x-16)
  assert.equal(lyric.x+ctx.measureText(lyric.t).width,406)
  assert.equal(images.length,0,'顶边不再绘制封面')
})

test('正面嵌件居中方裁，缺图清空小框，归位时方形封面和小框保留原曲槽位',()=>{
  const {createSpineGeometry,setSpineSlot,drawFallback,ctx,images,clears,COVER_SIZE,COVER_POSITION}=spineFixture()
  const geo=createSpineGeometry()
  const pos=geo.getAttribute('position')
  assert.equal(pos.count,12)
  assert.equal(geo.index.count,18)
  assert.ok(Math.abs((pos.getX(4)+pos.getX(5))/2+2.159)<1e-4 && pos.getZ(4)>.206)
  assert.ok(Math.abs(pos.getY(4)-3.7)<1e-4)
  assert.ok(Math.abs(pos.getX(5)-pos.getX(4)-(pos.getY(4)-pos.getY(6)))<1e-5)
  const [x,y,z]=COVER_POSITION
  assert.ok(Math.abs(x+COVER_SIZE/2-2.28)<1e-5)
  for(let i=8;i<12;i++){
    assert.ok(Math.abs(pos.getX(i)-x-(i%2 ? 1 : -1)*COVER_SIZE/2)<1e-5)
    assert.ok(Math.abs(pos.getY(i)-y-(i<10 ? 1 : -1)*COVER_SIZE/2)<1e-5)
    assert.ok(Math.abs(pos.getZ(i)-z)<1e-5)
  }
  setSpineSlot(geo,'12',191)
  const outgoing=geo.clone()
  setSpineSlot(geo,'5')
  for(let i=0;i<pos.count;i++){
    assert.equal(outgoing.getAttribute('tile').getX(i),191)
    assert.equal(outgoing.getAttribute('tile').getY(i),12)
    assert.equal(geo.getAttribute('tile').getX(i),-2)
    assert.equal(geo.getAttribute('tile').getY(i),5)
  }
  drawFallback(ctx,'0','测试',false,{naturalWidth:300,naturalHeight:200})
  assert.deepEqual(images[0].slice(1),[50,0,200,200,0,0,44,44])
  assert.deepEqual(images[1].slice(1),[418,2])
  drawFallback(ctx,'1','缺图',true)
  assert.deepEqual(clears.at(-1),[416,0,48,48])
  assert.equal(images.length,2)
})

function dossierFixture(){
  const {buildSync}=require('esbuild')
  const {fileURLToPath}=require('node:url')
  const out=buildSync({
    entryPoints:[fileURLToPath(new URL('../src/scene/scene.ts',import.meta.url))],
    bundle:true,write:false,format:'cjs',platform:'node',target:'es2022',external:['three'],loader:{'.glb':'empty'},
  })
  const mod={exports:{}}
  let finishDecode
  class Image { decode(){return new Promise(resolve=>{finishDecode=resolve})} }
  vm.runInNewContext(out.outputFiles[0].text,{module:mod,exports:mod.exports,require,performance,Image})
  const track={id:'4',title:'Fifth',coverUrl:'cover-5'}
  const scene=Object.assign(Object.create(mod.exports.ArchiveScene.prototype),{
    selectedRecord:0,catalog:{collections:[],records:[{track},{track:{id:'5',title:'Sixth'}}]},
    mediaArchive:track,mediaCover:{visible:true},mediaCoverTexture:{},coverGeneration:0,
    mediaLabel:{visible:false},labelDirty:false,lastLabelKey:'',
    targetDetail:0,lift:{value:0.4},mediaFromLibrary:true,mediaProgressPaint:0,
    drawLabel(){},paintTopSpine(){},renderState:{invalidate(){}},
  })
  return {scene,track,finishDecode:()=>finishDecode()}
}

test('左侧歌名标签在选中浏览、抽取与归档全程一直显示，切歌更新、滑行暂缓、空队列隐藏',()=>{
  const {scene}=dossierFixture()
  const titles=[]
  scene.drawLabel=()=>titles.push(scene.mediaArchive.title)
  scene.loadMediaCover=()=>{}
  scene.detail=0
  scene.syncMediaDossier()
  assert.equal(scene.mediaLabel.visible,true)
  assert.equal(titles.at(-1),'Fifth')
  scene.targetDetail=1
  scene.syncMediaDossier()
  assert.equal(scene.mediaLabel.visible,true)
  scene.targetDetail=0
  for(const detail of [1,0.04,0.031,0.029,0]){
    scene.detail=detail
    scene.updateMediaDossier()
    scene.syncMediaDossier()
    assert.equal(scene.mediaLabel.visible,true)
  }
  scene.selectedRecord=1
  scene.syncMediaDossier()
  assert.equal(scene.mediaLabel.visible,true)
  assert.equal(titles.at(-1),'Sixth')
  const countBeforeGlide=titles.length
  scene.dragTrack={lane:0,row:0}
  scene.selectedRecord=0
  scene.syncMediaDossier()
  assert.equal(scene.mediaLabel.visible,false)
  assert.equal(scene.labelDirty,true)
  assert.equal(titles.length,countBeforeGlide)
  scene.dragTrack=null
  scene.syncMediaDossier()
  assert.equal(scene.mediaLabel.visible,true)
  assert.equal(scene.labelDirty,false)
  assert.equal(titles.at(-1),'Fifth')
  scene.catalog.records=[]
  scene.syncMediaDossier()
  assert.equal(scene.mediaLabel.visible,false)
})

test('正方形封面跨过归档阈值仍在原卡上，切到缺图歌曲时拒绝迟到的旧图',async()=>{
  const {scene,track,finishDecode}=dossierFixture()
  for(const detail of [1,0.1,0.041,0.04,0.02,0]){
    scene.detail=detail
    scene.updateMediaDossier()
    assert.equal(scene.mediaCover.visible,true)
  }
  scene.syncMediaDossier()
  assert.equal(scene.mediaCover.visible,true)
  const pending=scene.loadMediaCover(track.coverUrl,true)
  scene.selectedRecord=1
  scene.syncMediaDossier()
  assert.equal(scene.mediaCover.visible,false)
  finishDecode()
  await pending
  assert.equal(scene.lastCoverImage,undefined)
  assert.equal(scene.mediaCover.visible,false)
})

test('换句只更新小纹理，重复进度不重绘，关掉歌词后立即撤下当前句',()=>{
  const {SpineInk,SpineAtlas,THREE}=spineFixture()
  const ink=new SpineInk(),atlas=new SpineAtlas(new THREE.Scene(),ink)
  const before=atlas.texture.version
  assert.equal(ink.setLine('1','测试','第一句',false),true)
  const painted=ink.texture.version
  assert.equal(ink.setLine('1','测试','第一句',false),false)
  assert.equal(ink.texture.version,painted)
  assert.equal(ink.setLine('1','测试','第二句',false),true)
  assert.equal(ink.texture.version,painted+1)
  assert.equal(ink.active.value,1)
  assert.equal(ink.setLine('1','测试','',false),true)
  assert.equal(ink.active.value,-1)
  assert.equal(atlas.texture.version,before)
  let disposed=0
  ink.texture.addEventListener('dispose',()=>disposed++)
  ink.dispose()
  assert.equal(disposed,1)
})

test('长队列复用图集槽位时，上传前不显示被淘汰的封面或歌名',()=>{
  const {SpineInk,SpineAtlas,THREE}=spineFixture()
  const atlas=new SpineAtlas(new THREE.Scene(),new SpineInk())
  const records=Array.from({length:525},(_,i)=>({track:{id:String(i),title:'Track '+i}}))
  const catalog={records,columnFiles:()=>records.map((_,i)=>i)}
  const source=new THREE.InstancedMesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial(),512)
  atlas.preload(catalog,250)
  atlas.flushTexture(undefined,true)
  const cells=[{lane:0,row:536}]
  atlas.update(cells,source,catalog,cells[0],true,undefined,true)
  assert.equal(atlas.mesh.instanceMatrix,source.instanceMatrix)
  assert.equal(atlas.getUploadedSlot('524'),null)
  assert.equal(atlas.tiles.getX(0),-1)
  atlas.update(cells,source,catalog,cells[0],false)
  assert.equal(atlas.tiles.getX(0),atlas.getUploadedSlot('524').slot)
  assert.equal(atlas.tiles.getY(0),524)
  atlas.clear()
  assert.equal(atlas.mesh.count,0)
  assert.equal(atlas.getUploadedSlot('524'),null)
})

test('同一曲目在短队列循环出现时只给最近一份档案印歌词',()=>{
  const {SpineInk,SpineAtlas,THREE}=spineFixture()
  const ink=new SpineInk(),atlas=new SpineAtlas(new THREE.Scene(),ink)
  const records=[{track:{id:'0',title:'一'}},{track:{id:'1',title:'二'}}]
  const catalog={records,laneCount:1,columnFiles:()=>[0,1],fileLocation:i=>({row:12+i,lane:0})}
  const source=new THREE.InstancedMesh(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial(),512)
  atlas.preload(catalog,0)
  atlas.flushTexture(undefined,true)
  const cells=[{lane:0,row:13},{lane:0,row:15},{lane:1,row:13}]
  ink.setLine('1','二','歌词',false)
  atlas.update(cells,source,catalog,cells[0],true)
  assert.deepEqual(cells.map((_,i)=>atlas.tiles.getY(i)),[1,-1,-1])
  atlas.update(cells,source,catalog,cells[2],true)
  assert.deepEqual(cells.map((_,i)=>atlas.tiles.getY(i)),[-1,-1,1])
})

test('ArchiveVault 在卸载时立即落盘尚未触发防抖的偏好和单曲备注',()=>{
  const saved={}
  const vault=new ArchiveVault({set:async(k,v)=>{saved[k]=v}})
  vault.savePrefs({dark:true,quality:'ultra',rhythm:'wave',entrance:'sea',typeface:'book',ambient:true,adaptiveColor:true,spineLyric:true})
  vault.patchSong('netease:99',{note:'深夜必听',accent:'#2e7d9b'})
  assert.equal(saved.prefs,undefined)
  assert.equal(saved.songNotes,undefined)
  vault.dispose()
  assert.equal(saved.prefs?.dark,true)
  assert.equal(saved.prefs?.spineLyric,true)
  assert.equal(saved.songNotes?.['netease:99']?.note,'深夜必听')
})

test('SpineAtlas 切换明暗主题时无视下载节流与移动延迟立即上传文字贴图',()=>{
  const {SpineInk,SpineAtlas,THREE}=spineFixture()
  const ink=new SpineInk(),atlas=new SpineAtlas(new THREE.Scene(),ink)
  const records=[{track:{id:'0',title:'晴天'}}]
  const catalog={records,laneCount:1,columnFiles:()=>[0],fileLocation:()=>({row:12,lane:0})}
  atlas.preload(catalog,0)
  atlas.flushTexture(undefined,true)
  atlas.loading=3
  atlas.setDark(true)
  assert.equal(atlas.flushTexture(undefined,false,true),true)
  assert.equal(atlas.flushTexture(undefined,false,true),false)
})
