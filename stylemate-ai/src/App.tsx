import { useEffect, useMemo, useRef, useState } from 'react'
import { Shirt, Sparkles, Plus, Search, Heart, Trash2, Camera, Palette, ShoppingBag, CalendarDays, UserRound, LayoutDashboard, Closet, WandSparkles, ChevronRight, X, Check, Upload, SlidersHorizontal } from 'lucide-react'
import type { ClothingItem, Category, Profile } from './types'
import { analyzeClothingImage } from './ai'
import { categories, palette, getColor, makeOutfits, explainOutfit } from './utils'

type Page = 'Overview' | 'My wardrobe' | 'AI stylist' | 'Try before you buy' | 'My profile'
const starterProfile: Profile = { name: 'Style Explorer', skinTone: 'Medium', undertone: 'Neutral', favoriteStyle: 'Casual' }
const initialItems: ClothingItem[] = [
  { id: 'demo-1', name: 'White cotton tee', category: 'Tops', color: 'White', colorHex: '#f4f1e9', style: 'Casual', image: '', createdAt: 1 },
  { id: 'demo-2', name: 'Black crew neck', category: 'Tops', color: 'Black', colorHex: '#222222', style: 'Casual', image: '', createdAt: 2 },
  { id: 'demo-3', name: 'Beige chinos', category: 'Bottoms', color: 'Beige', colorHex: '#c8b18b', style: 'Smart casual', image: '', createdAt: 3 },
  { id: 'demo-4', name: 'Blue jeans', category: 'Bottoms', color: 'Blue', colorHex: '#477ca8', style: 'Casual', image: '', createdAt: 4 },
  { id: 'demo-5', name: 'White sneakers', category: 'Shoes', color: 'White', colorHex: '#f4f1e9', style: 'Versatile', image: '', createdAt: 5 }
]
const read = <T,>(key: string, fallback: T): T => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}
function App() {
  const [page, setPage] = useState<Page>('Overview')
  const [items, setItems] = useState<ClothingItem[]>(() => read('stylemate-items', initialItems))
  const [profile, setProfile] = useState<Profile>(() => read('stylemate-profile', starterProfile))
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [showAdd, setShowAdd] = useState(false)
  const [candidate, setCandidate] = useState<ClothingItem | null>(null)
  const [saved, setSaved] = useState<string[]>(() => read('stylemate-saved', []))
  const [occasion, setOccasion] = useState('Everyday')
  const [notice, setNotice] = useState('')
  useEffect(() => { localStorage.setItem('stylemate-items', JSON.stringify(items)) }, [items])
  useEffect(() => { localStorage.setItem('stylemate-profile', JSON.stringify(profile)) }, [profile])
  useEffect(() => { localStorage.setItem('stylemate-saved', JSON.stringify(saved)) }, [saved])
  const outfits = useMemo(() => makeOutfits(items, profile.undertone, profile.favoriteStyle), [items, profile])
  const filtered = items.filter(i => (filter === 'All' || i.category === filter) && `${i.name} ${i.color} ${i.style}`.toLowerCase().includes(query.toLowerCase()))
  const addItem = (item: ClothingItem) => { setItems(prev => [item, ...prev]); setShowAdd(false); setNotice('Added to your wardrobe'); setTimeout(() => setNotice(''), 2500) }
  const removeItem = (id: string) => setItems(prev => prev.filter(i => i.id !== id))
  const toggleSave = (key: string) => setSaved(prev => prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key])
  const nav = [
    { name: 'Overview' as Page, icon: LayoutDashboard, group: 'WORKSPACE' },
    { name: 'My wardrobe' as Page, icon: Shirt },
    { name: 'AI stylist' as Page, icon: WandSparkles },
    { name: 'Try before you buy' as Page, icon: ShoppingBag, group: 'YOUR STYLE' },
    { name: 'My profile' as Page, icon: UserRound }
  ]
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>stylemate<span className="brand-dot">.</span></span></div>
      <div className="side-label">WORKSPACE</div>
      {nav.map((n, i) => <button key={n.name} className={`nav-item ${page === n.name ? 'active' : ''}`} onClick={() => setPage(n.name)}><n.icon size={18}/><span>{n.name}</span>{page === n.name && <span className="nav-indicator"/>}</button>)}
      <div className="sidebar-bottom"><div className="tip-card"><div className="tip-icon"><Sparkles size={16}/></div><strong>Style tip</strong><p>Great style starts with knowing what you already own.</p></div><div className="user-mini"><div className="avatar">{profile.name.slice(0,1).toUpperCase()}</div><div><strong>{profile.name}</strong><small>Personal account</small></div><button title="Edit profile" onClick={() => setPage('My profile')}><SlidersHorizontal size={16}/></button></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace <ChevronRight size={14}/> <strong>{page}</strong></div><div className="top-actions"><span className="local-badge"><span/> Saved on this device</span><button className="icon-button" onClick={() => setPage('My profile')} title="Profile"><UserRound size={18}/></button></div></header>
      <div className="content">
        {page === 'Overview' && <Overview items={items} outfits={outfits} profile={profile} setPage={setPage} setOccasion={setOccasion} occasion={occasion} saved={saved} toggleSave={toggleSave}/>}
        {page === 'My wardrobe' && <Wardrobe items={filtered} total={items.length} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} onAdd={() => setShowAdd(true)} onRemove={removeItem}/>}
        {page === 'AI stylist' && <Stylist outfits={outfits} saved={saved} toggleSave={toggleSave} occasion={occasion} setOccasion={setOccasion} itemsCount={items.length}/>}
        {page === 'Try before you buy' && <TryBuy candidate={candidate} setCandidate={setCandidate} items={items} profile={profile} onAdd={addItem}/>}
        {page === 'My profile' && <ProfilePage profile={profile} setProfile={setProfile}/>}
      </div>
    </main>
    {showAdd && <AddItemModal onClose={() => setShowAdd(false)} onAdd={addItem}/>}
    {notice && <div className="toast"><Check size={16}/>{notice}</div>}
  </div>
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}
function Overview({ items, outfits, profile, setPage, setOccasion, occasion, saved, toggleSave }: any) {
  const [selectedOccasion, setSelectedOccasion] = useState(occasion)
  const top = outfits[0]
  return <><PageHeading eyebrow="YOUR PERSONAL STYLE SPACE" title={`Good morning, ${profile.name.split(' ')[0]}.`} description="A little inspiration to make getting dressed feel effortless." action={<button className="primary-button" onClick={() => setPage('AI stylist')}><Sparkles size={16}/> Find my outfit</button>}/>
    <section className="hero-panel"><div className="hero-copy"><span className="hero-kicker"><Sparkles size={13}/> YOUR DAILY STYLE EDIT</span><h2>Wear what you have.<br/><em>Love how you look.</em></h2><p>Your wardrobe has more possibilities than you think. Let's find your next favorite outfit.</p><button className="light-button" onClick={() => setPage('AI stylist')}>Explore outfit ideas <ChevronRight size={16}/></button></div><div className="hero-art"><div className="sun-disc"/><div className="hero-photo"><div className="hero-tag">THE EVERYDAY EDIT</div><div className="fashion-illustration"><div className="hanger">⌁</div><div className="shirt-shape"/></div><div className="hero-caption">A wardrobe that works for you.</div></div><div className="hero-sticker">STYLE<br/>YOUR WAY</div></div></section>
    <div className="section-title-row"><div><div className="eyebrow">AT A GLANCE</div><h2>Your style dashboard</h2></div><button className="text-button" onClick={() => setPage('My wardrobe')}>View wardrobe <ChevronRight size={15}/></button></div>
    <div className="stats-grid"><Stat icon={<Shirt/>} label="Wardrobe pieces" value={items.length} note="Pieces in your closet" tone="peach"/><Stat icon={<Sparkles/>} label="Outfit ideas" value={outfits.length} note="Combinations found" tone="lavender"/><Stat icon={<Heart/>} label="Saved looks" value={saved.length} note="Your personal favorites" tone="sage"/></div>
    <div className="section-title-row"><div><div className="eyebrow">A GOOD PLACE TO START</div><h2>Today's outfit inspiration</h2></div><button className="text-button" onClick={() => setPage('AI stylist')}>See all ideas <ChevronRight size={15}/></button></div>
    <div className="inspiration-grid"><div className="inspiration-main"><div className="inspiration-top"><span className="pill">EDITOR'S PICK FOR YOUR CLOSET</span><button className={`heart-button ${top && saved.includes(top.items.map((x:any)=>x.id).join('-')) ? 'liked' : ''}`} onClick={() => top && toggleSave(top.items.map((x:any)=>x.id).join('-'))}><Heart size={17}/></button></div>{top ? <><OutfitVisual items={top.items}/><div className="outfit-meta"><div><h3>The effortless everyday</h3><p>{top.items.map((i:any)=>i.name).join(' · ')}</p></div><span className="score">{top.score}% match</span></div></> : <EmptyState text="Add at least one top and one bottom to create outfit ideas." action={() => setPage('My wardrobe')}/>}</div><div className="side-prompt"><div className="prompt-icon"><Palette size={20}/></div><span className="eyebrow">A LITTLE COLOR THEORY</span><h3>Find the colors that feel like you.</h3><p>Set your undertone and style preferences to make your recommendations more personal.</p><button className="outline-button" onClick={() => setPage('My profile')}>Set up my profile <ChevronRight size={15}/></button><div className="swatch-row">{['#d5a77a','#82947c','#b5a4c5','#e4c7a8','#647b91'].map(c=><span key={c} style={{background:c}}/>)}</div></div></div>
    <div className="section-title-row"><div><div className="eyebrow">MAKE IT YOURS</div><h2>What are you dressing for?</h2></div></div><div className="occasion-grid">{['Everyday','Work','Date night','Weekend','Party'].map((o,i)=><button className={`occasion-card ${selectedOccasion===o?'selected':''}`} key={o} onClick={()=>{setSelectedOccasion(o);setOccasion(o)}}><span className={`occasion-symbol symbol-${i}`}>{['✳','▤','♡','☼','✦'][i]}</span><strong>{o}</strong><ChevronRight size={15}/></button>)}</div>
  </>
}
function Stat({ icon, label, value, note, tone }: any) { return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div> }
function OutfitVisual({ items }: { items: ClothingItem[] }) { return <div className="outfit-visual">{items.map((item,i)=><div className="outfit-piece" key={item.id}><ItemImage item={item}/><span>{item.category}</span></div>)}</div> }
function ItemImage({ item }: { item: ClothingItem }) { return item.image ? <img src={item.image} alt={item.name}/> : <div className="item-placeholder" style={{background: `linear-gradient(145deg, ${item.colorHex}22, ${item.colorHex}66)`}}><Shirt size={32} color={item.colorHex}/></div> }
function EmptyState({ text, action }: any) { return <div className="empty-state"><Shirt size={28}/><p>{text}</p>{action && <button className="outline-button" onClick={action}>Go to wardrobe</button>}</div> }
function Wardrobe({ items, total, filter, setFilter, query, setQuery, onAdd, onRemove }: any) {
  return <><PageHeading eyebrow="YOUR DIGITAL CLOSET" title="My wardrobe" description={`${total} pieces, endless ways to wear them.`} action={<button className="primary-button" onClick={onAdd}><Plus size={17}/> Add clothing</button>}/>
    <div className="wardrobe-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your wardrobe..."/></div><div className="filter-tabs">{['All',...categories].map(c=><button key={c} className={filter===c?'active':''} onClick={()=>setFilter(c)}>{c}</button>)}</div></div>
    {items.length ? <div className="wardrobe-grid">{items.map((item:ClothingItem)=><div className="clothing-card" key={item.id}><div className="clothing-image"><ItemImage item={item}/><button className="remove-button" title="Remove item" onClick={()=>onRemove(item.id)}><Trash2 size={15}/></button><span className="category-tag">{item.category}</span></div><div className="clothing-info"><strong>{item.name}</strong><div><span className="color-dot" style={{background:item.colorHex}}/>{item.color}<span className="info-separator">·</span>{item.style}</div></div></div>)}</div> : <EmptyState text="No clothing found. Add a piece or change your filters." action={onAdd}/>}
  </>
}
function Stylist({ outfits, saved, toggleSave, occasion, setOccasion, itemsCount }: any) {
  return <><PageHeading eyebrow="YOUR PERSONAL STYLIST" title="The outfit studio" description="Thoughtful combinations made from pieces you already own."/>
    <div className="stylist-controls"><div><label>WHAT'S THE OCCASION?</label><div className="select-wrap"><CalendarDays size={16}/><select value={occasion} onChange={e=>setOccasion(e.target.value)}>{['Everyday','Work','Date night','Weekend','Party','Formal event','Travel'].map(o=><option key={o}>{o}</option>)}</select></div></div><div className="stylist-note"><Sparkles size={17}/><span>Looks are matched from your own wardrobe and profile preferences.</span></div></div>
    {!itemsCount || !outfits.length ? <EmptyState text="Add at least one top and one bottom to your wardrobe to generate outfit combinations."/> : <div className="looks-grid">{outfits.map((o:any,index:number)=>{const key=o.items.map((i:any)=>i.id).join('-');return <div className="look-card" key={key}><div className="look-image"><OutfitVisual items={o.items}/><span className="look-number">LOOK 0{index+1}</span><button className={`heart-button ${saved.includes(key)?'liked':''}`} onClick={()=>toggleSave(key)}><Heart size={17}/></button></div><div className="look-details"><div><span className="eyebrow">{occasion.toUpperCase()} EDIT</span><h3>{['The easy classic','Modern balance','Off-duty favorite','Clean and considered','Everyday essential','The relaxed edit'][index]}</h3></div><span className="score">{o.score}%</span></div><p>{explainOutfit(o.items.map((i:any)=>i.name))}</p><div className="look-items">{o.items.map((i:any)=><span key={i.id}>{i.name}</span>)}</div></div>})}</div>}
    <p className="disclaimer">Style scores are heuristic suggestions, not objective judgments. Try the combinations and keep what feels like you.</p>
  </>
}
function TryBuy({ candidate, setCandidate, items, profile, onAdd }: any) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [name,setName] = useState('New clothing item')
  const [category,setCategory] = useState<Category>('Tops')
  const [color,setColor] = useState('Olive')
  const [hex,setHex] = useState('#69734a')
  const [style,setStyle] = useState('Casual')
  const [image,setImage] = useState('')
  const [checked,setChecked] = useState(false)
  const handleFile = (file?:File) => { if(!file)return; const reader=new FileReader(); reader.onload=()=>setImage(String(reader.result)); reader.readAsDataURL(file); setChecked(false) }
  const compatible = items.filter((i:ClothingItem)=>i.category!==category && (i.color===color || ['Black','White','Navy','Beige','Brown','Grey','Cream'].includes(i.color) || ['Black','White','Navy','Beige','Brown','Grey','Cream'].includes(color)))
  const toneColors = profile.undertone==='Warm'?['Olive','Green','Brown','Cream','Beige','Navy']:profile.undertone==='Cool'?['Navy','Blue','Purple','Grey','White','Pink']:['Black','White','Navy','Beige','Brown','Grey','Cream']
  const toneFit = toneColors.includes(color)
  return <><PageHeading eyebrow="SHOP WITH CONFIDENCE" title="Try before you buy" description="Check how a new piece could work with your style and the clothes you already own."/>
    <div className="try-layout"><div className="try-form-card"><div className="card-heading"><div className="mini-icon"><ShoppingBag size={18}/></div><div><h3>Check a new piece</h3><p>Add a photo or describe the item.</p></div></div>
      <button className="upload-zone" onClick={()=>inputRef.current?.click()}><input ref={inputRef} hidden type="file" accept="image/*" onChange={e=>handleFile(e.target.files?.[0])}/>{image?<img src={image} alt="Candidate clothing"/>:<><div className="upload-icon"><Upload size={21}/></div><strong>Upload clothing photo</strong><span>JPG, PNG or WEBP · Stored locally in this demo</span></>}</button>
      <div className="field"><label>ITEM NAME</label><input value={name} onChange={e=>setName(e.target.value)}/></div>
      <div className="form-row"><div className="field"><label>CATEGORY</label><select value={category} onChange={e=>setCategory(e.target.value as Category)}>{categories.map(c=><option key={c}>{c}</option>)}</select></div><div className="field"><label>STYLE</label><select value={style} onChange={e=>setStyle(e.target.value)}>{['Casual','Smart casual','Formal','Streetwear','Versatile'].map(s=><option key={s}>{s}</option>)}</select></div></div>
      <div className="field"><label>MAIN COLOR</label><div className="color-picker">{palette.map(c=><button title={c.name} key={c.name} className={color===c.name?'chosen':''} style={{background:c.hex}} onClick={()=>{setColor(c.name);setHex(c.hex);setChecked(false)}}/>)}</div><span className="field-hint">Selected: {color}</span></div>
      <button className="primary-button full-button" onClick={()=>{setCandidate({id:'candidate',name,category,color,colorHex:hex,style,image,createdAt:Date.now()});setChecked(true)}}><Sparkles size={16}/> Check compatibility</button>
    </div><div className="results-column">{checked ? <div className="result-card"><div className="result-heading"><span className="pill">STYLE COMPATIBILITY</span><span className="result-check"><Check size={16}/></span></div><div className="candidate-preview"><div className="candidate-swatch" style={{background:hex}}>{image&&<img src={image} alt={name}/>}</div><div><h3>{name}</h3><p>{category} · {color} · {style}</p></div></div><div className="compat-score"><div><span>Color palette alignment</span><strong>{toneFit?'Good match':'Worth experimenting'}</strong></div><div className="progress"><span style={{width:toneFit?'86%':'58%'}}/></div><p>{toneFit?`${color} is included in a commonly suggested palette for ${profile.undertone.toLowerCase()} undertones.`:`${color} isn't in the starter palette for ${profile.undertone.toLowerCase()} undertones, but personal preference and contrast matter more than rigid rules.`}</p></div><div className="match-list"><h4>Pieces in your wardrobe to pair it with</h4>{compatible.length?compatible.slice(0,4).map((i:ClothingItem)=><div className="match-row" key={i.id}><div className="match-thumb"><ItemImage item={i}/></div><div><strong>{i.name}</strong><small>{i.color} · {i.category}</small></div><Check size={16}/></div>):<p className="muted">Add more wardrobe items to discover combinations.</p>}</div><button className="outline-button full-button" onClick={()=>onAdd(candidate)}> <Plus size={16}/> Add this item to my wardrobe</button></div>:<div className="empty-result"><div className="empty-result-art"><Palette size={42}/></div><h3>Your next great find?</h3><p>Upload or describe a piece to see how its color and category could fit into your existing wardrobe.</p><div className="result-benefits"><span><Check size={15}/> Color palette guidance</span><span><Check size={15}/> Existing wardrobe matches</span><span><Check size={15}/> Practical styling ideas</span></div></div>}<div className="note-card"><strong>A note on color analysis</strong><p>Color suggestions are starting points, not rules. Screen settings, lighting, fabric texture and your personal taste all affect how a color looks.</p></div></div></div>
  </>
}
function ProfilePage({ profile, setProfile }: any) {
  const update=(key:keyof Profile,value:string)=>setProfile((p:Profile)=>({...p,[key]:value}))
  return <><PageHeading eyebrow="MAKE IT PERSONAL" title="Your style profile" description="A few details help shape recommendations around your preferences."/><div className="profile-layout"><div className="profile-card"><div className="profile-avatar">{profile.name.slice(0,1).toUpperCase()}</div><div className="field"><label>WHAT SHOULD WE CALL YOU?</label><input value={profile.name} onChange={e=>update('name',e.target.value)}/></div><div className="field"><label>SKIN TONE (SELF-SELECTED)</label><select value={profile.skinTone} onChange={e=>update('skinTone',e.target.value)}>{['Fair','Light','Medium','Tan','Deep'].map(x=><option key={x}>{x}</option>)}</select><span className="field-hint">This is optional. Choose the description you feel best represents you.</span></div><div className="field"><label>UNDERTONE (OPTIONAL)</label><div className="choice-row">{['Warm','Cool','Neutral','Not sure'].map(x=><button className={profile.undertone===x?'selected':''} key={x} onClick={()=>update('undertone',x)}>{x}</button>)}</div></div><div className="field"><label>YOUR GO-TO STYLE</label><div className="choice-row wrap">{['Casual','Smart casual','Formal','Streetwear','Minimalist','Versatile'].map(x=><button className={profile.favoriteStyle===x?'selected':''} key={x} onClick={()=>update('favoriteStyle',x)}>{x}</button>)}</div></div><div className="privacy-note"><Check size={16}/><span>Your profile is currently saved only in this browser on this device.</span></div></div><div className="profile-aside"><div className="palette-card"><span className="eyebrow">YOUR STYLE PALETTE</span><h3>Colors to explore</h3><p>Starter suggestions based on your selected undertone. Wear what makes you feel good.</p><div className="palette-large">{(profile.undertone==='Warm'?['#b77b52','#8a6b43','#69734a','#d8c3a0','#a64f3c']:profile.undertone==='Cool'?['#536b8b','#7a668c','#9cabb8','#d99ba7','#34465d']:['#222222','#f4f1e9','#24364b','#c8b18b','#929292']).map((c,i)=><div key={c} style={{background:c}}><span>{['01','02','03','04','05'][i]}</span></div>)}</div></div><div className="privacy-card"><UserRound size={20}/><h3>Your style, your rules.</h3><p>Skin tone and undertone are only one part of personal style. Fit, comfort, culture, context and preference matter too.</p></div></div></div></>
}
function AddItemModal({ onClose, onAdd }: any) {
  const [name,setName]=useState('')
  const [category,setCategory]=useState<Category>('Tops')
  const [color,setColor]=useState('Black')
  const [hex,setHex]=useState('#222222')
  const [style,setStyle]=useState('Casual')
  const [image,setImage]=useState('')
  const [file,setFile]=useState<File | null>(null)
  const [aiBusy,setAiBusy]=useState(false)
  const [aiStatus,setAiStatus]=useState('')
  const [aiResult,setAiResult]=useState('')
  const fileRef=useRef<HTMLInputElement>(null)
  const upload=(next?:File)=>{if(!next)return;setFile(next);setAiResult('');setAiStatus('');const r=new FileReader();r.onload=()=>setImage(String(r.result));r.readAsDataURL(next)}
  const runAnalysis=async()=>{
    if(!file)return
    setAiBusy(true);setAiResult('')
    try {
      const result=await analyzeClothingImage(file,setAiStatus)
      setCategory(result.category);setColor(result.color);setHex(result.colorHex)
      if(!name.trim())setName(`${result.color} ${result.category==='Tops'?'top':result.category==='Bottoms'?'bottom':result.category==='Shoes'?'shoes':result.category==='Outerwear'?'jacket':'accessory'}`)
      setAiResult(`Detected ${result.category.toLowerCase()} · ${result.color.toLowerCase()} · ${result.confidence}% model confidence`)
      setAiStatus(`${result.engine}. Photo analysis runs on this device.`)
    } catch(error) {
      console.error(error)
      setAiStatus('AI model could not load. Check your connection and try again; you can still add the item manually.')
    } finally { setAiBusy(false) }
  }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">GROW YOUR DIGITAL CLOSET · V2</span><h2>Add a clothing piece</h2></div><button className="icon-button" onClick={onClose}><X size={19}/></button></div><button className="modal-upload" onClick={()=>fileRef.current?.click()}><input ref={fileRef} hidden type="file" accept="image/*" onChange={e=>upload(e.target.files?.[0])}/>{image?<img src={image} alt="Clothing preview"/>:<><Camera size={22}/><strong>Upload a photo</strong><span>Choose an image from your device</span></>}</button>
    {file && <div className="ai-analyze-panel"><div className="ai-panel-copy"><span className="ai-sparkle"><Sparkles size={15}/></span><div><strong>AI clothing scan</strong><small>Detect category and dominant color on this device</small></div></div><button className="primary-button ai-button" disabled={aiBusy} onClick={runAnalysis}>{aiBusy?<><span className="ai-spinner"/> Analyzing…</>:<><Sparkles size={15}/> Analyze photo</>}</button>{(aiStatus||aiResult)&&<div className={`ai-status ${aiResult?'success':''}`}>{aiResult||aiStatus}</div>}</div>}
    <div className="field"><label>ITEM NAME</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Relaxed white shirt"/></div><div className="form-row"><div className="field"><label>CATEGORY</label><select value={category} onChange={e=>setCategory(e.target.value as Category)}>{categories.map(c=><option key={c}>{c}</option>)}</select></div><div className="field"><label>STYLE</label><select value={style} onChange={e=>setStyle(e.target.value)}>{['Casual','Smart casual','Formal','Streetwear','Minimalist','Versatile'].map(s=><option key={s}>{s}</option>)}</select></div></div><div className="field"><label>MAIN COLOR</label><div className="color-picker">{palette.map(c=><button key={c.name} title={c.name} className={color===c.name?'chosen':''} style={{background:c.hex}} onClick={()=>{setColor(c.name);setHex(c.hex)}}/>)}</div><span className="field-hint">Selected: {color}</span></div><div className="modal-actions"><button className="outline-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={!name.trim()} onClick={()=>onAdd({id:crypto.randomUUID(),name:name.trim(),category,color,colorHex:hex,style,image,createdAt:Date.now()})}><Plus size={16}/> Add to wardrobe</button></div></div></div>
}

export default App