import React, { useEffect, useMemo, useRef, useState } from 'react'
import { products } from './products'

const categories = ['All', 'Tech', 'Fashion', 'Home', 'Travel']
const money = n => '₹' + n.toLocaleString('en-IN')
const getProduct = id => products.find(p => p.id === Number(id))
const asset = image => import.meta.env.BASE_URL + 'products/' + image + '.webp'

function useStored(key, fallback) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch {} }, [key, value])
  return [value, setValue]
}
function ProductImage({product, className=''}) {
  return <img className={'product-image '+className} src={asset(product.image)} alt={product.name} loading="lazy" />
}

function Modal({children, title, onClose, drawer=false}) {
  const ref=useRef(null)
  useEffect(()=>{
    const old=document.activeElement
    const oldOverflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    ref.current?.focus()
    const handle=e=>{
      if(e.key==='Escape') onClose()
      if(e.key==='Tab'){
        const nodes=Array.from(ref.current?.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')||[])
        if(!nodes.length) return
        if(e.shiftKey && (document.activeElement===nodes[0]||document.activeElement===ref.current)){e.preventDefault();nodes.at(-1).focus()}
        else if(!e.shiftKey && (document.activeElement===nodes.at(-1)||document.activeElement===ref.current)){e.preventDefault();nodes[0].focus()}
      }
    }
    document.addEventListener('keydown',handle)
    return ()=>{document.body.style.overflow=oldOverflow;document.removeEventListener('keydown',handle);old?.focus?.()}
  },[])
  return <div className={'overlay '+(drawer?'drawer-overlay':'')} onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <section ref={ref} tabIndex={-1} className={'modal '+(drawer?'drawer':'')} role="dialog" aria-modal="true" aria-label={title}>
      <header className="modal-header"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label={'Close '+title}>×</button></header>
      {children}
    </section>
  </div>
}

export default function App(){
  const [cart,setCart]=useStored('nook-cart-v1',{})
  const [favorites,setFavorites]=useStored('nook-favorites-v1',[])
  const [category,setCategory]=useState('All')
  const [search,setSearch]=useState('')
  const [sort,setSort]=useState('featured')
  const [wishlistOnly,setWishlistOnly]=useState(false)
  const [panel,setPanel]=useState(null)
  const [detail,setDetail]=useState(null)
  const [toast,setToast]=useState('')
  const [order,setOrder]=useState(null)
  const timer=useRef(null)
  const close=()=>{setPanel(null);setDetail(null)}
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function flash(message){setToast(message);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),2300)}
  const cartItems=Object.entries(cart).flatMap(([id,qty])=>getProduct(id)&&Number.isInteger(qty)&&qty>0?[{product:getProduct(id),qty}]:[])
  const count=cartItems.reduce((s,x)=>s+x.qty,0)
  const subtotal=cartItems.reduce((s,x)=>s+x.qty*x.product.price,0)
  const shipping=subtotal===0||subtotal>=1499?0:99
  const total=subtotal+shipping

  function changeQty(id,delta){
    setCart(prev=>{
      const next={...prev}
      const value=(next[id]||0)+delta
      if(value<=0)delete next[id]
      else next[id]=Math.min(99,value)
      return next
    })
  }
  function add(p){changeQty(p.id,1);flash(p.name+' added to cart')}
  function remove(id){setCart(prev=>{const next={...prev};delete next[id];return next})}
  function favorite(p){setFavorites(prev=>prev.includes(p.id)?prev.filter(x=>x!==p.id):[...prev,p.id])}
  function selectCategory(c){setCategory(c);setWishlistOnly(false);setSearch('');document.getElementById('shop')?.scrollIntoView({behavior:'smooth'})}
  function showWishlist(){setWishlistOnly(v=>!v);setCategory('All');setSearch('');document.getElementById('shop')?.scrollIntoView({behavior:'smooth'})}
  const visible=useMemo(()=>{
    let list=products.filter(p=>(category==='All'||p.category===category)&&(!wishlistOnly||favorites.includes(p.id))&&[p.name,p.category,p.color].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
    if(sort==='low')list.sort((a,b)=>a.price-b.price)
    if(sort==='high')list.sort((a,b)=>b.price-a.price)
    if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name))
    return list
  },[category,search,sort,wishlistOnly,favorites])

  function placeOrder(e){
    e.preventDefault()
    if(!count) return
    setOrder({number:'DEMO-'+Date.now().toString().slice(-6),count,total})
    setCart({})
    setPanel('success')
  }
  return <>
    <a className="skip" href="#shop">Skip to products</a>
    <div className="announcement">Demo store <span>·</span> Free delivery on sample orders of ₹1,499 or more</div>
    <header className="site-header">
      <div className="wrap header-main">
        <a href="#" className="brand" onClick={()=>{setCategory('All');setWishlistOnly(false);setSearch('')}}>nook<span>&</span>co<span className="brand-dot">.</span></a>
        <div className="header-links"><a href="#shop">Shop</a><a href="#categories">Categories</a></div>
        <form className="search-box" onSubmit={e=>{e.preventDefault();document.getElementById('shop')?.scrollIntoView({behavior:'smooth'})}}>
          <span aria-hidden="true">⌕</span><input type="search" aria-label="Search products" placeholder="Search products…" value={search} onChange={e=>{setSearch(e.target.value);setWishlistOnly(false);setCategory('All')}}/><button type="submit">Search</button>
        </form>
        <div className="header-actions">
          <button className={'action-btn '+(wishlistOnly?'active':'')} onClick={showWishlist} aria-label="View wishlist" title="Wishlist"><span className="heart">{wishlistOnly?'♥':'♡'}</span><span className="action-label">Wishlist</span>{favorites.length>0&&<b>{favorites.length}</b>}</button>
          <button className="action-btn cart-btn" onClick={()=>setPanel('cart')} aria-label={'Cart, '+count+' items'}><span className="bag-icon" aria-hidden="true"/><span className="action-label">Cart</span><b>{count}</b></button>
        </div>
      </div>
    </header>
    <main className="wrap">
      <section className="hero">
        <div className="hero-copy"><p className="eyebrow">THE EVERYDAY EDIT</p><h1>Good things<br/>for <em>every day.</em></h1><p>Thoughtfully selected essentials for your home, style and wherever life takes you.</p><button className="btn primary" onClick={()=>selectCategory('All')}>Explore the collection <span aria-hidden="true">↗</span></button></div>
        <div className="hero-gallery"><img className="hero-main-img" src={asset('headphones')} alt="Charcoal wireless headphones"/><div className="hero-mini"><img src={asset('backpack')} alt="Sand canvas backpack"/><img src={asset('bottle')} alt="Sage insulated bottle"/></div><div className="hero-caption"><span>Curated for everyday living.</span><b>01 / Essentials</b></div></div>
      </section>
      <section className="category-section" id="categories"><div className="section-heading"><h2>Shop by category</h2><button className="text-btn" onClick={()=>selectCategory('All')}>View all products ↗</button></div><div className="category-grid">{[['Tech','headphones'],['Fashion','sneakers'],['Home','lamp'],['Travel','backpack']].map(([c,img])=><button key={c} className={'category-card '+(category===c?'chosen':'')} onClick={()=>selectCategory(c)}><img src={asset(img)} alt=""/><div><strong>{c}</strong><span>Explore →</span></div></button>)}</div></section>
      <section id="shop" className="catalog">
        <p className="eyebrow">SHOP THE COLLECTION</p>
        <div className="section-heading catalog-heading"><h2>{wishlistOnly?'Your wishlist':search.trim()?'Search results':'Find your everyday favorites'}</h2><label className="select-label">Sort by <select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name: A–Z</option></select></label></div>
        <div className="filters-row"><div className="filters" aria-label="Product categories">{categories.map(c=><button className={category===c?'filter selected':'filter'} key={c} onClick={()=>{setCategory(c);setWishlistOnly(false)}} aria-pressed={category===c&&!wishlistOnly}>{c==='All'?'All products':c}</button>)}</div><span>{visible.length} {visible.length===1?'product':'products'}</span></div>
        {visible.length===0?<div className="empty"><span className="empty-icon" aria-hidden="true">{wishlistOnly?'♡':'⌕'}</span><h3>{wishlistOnly?'Save the things you love':'No products found'}</h3><p>{wishlistOnly?'Tap the heart on any product to save it here.':'Try another search or choose a different category.'}</p><button className="btn primary" onClick={()=>selectCategory('All')}>Browse products</button></div>:<div className="product-grid">{visible.map(p=><article className="product-card" key={p.id}>
          <div className="product-photo"><button className="image-btn" onClick={()=>setDetail(p)} aria-label={'View '+p.name}><ProductImage product={p}/></button><span className="discount">{Math.round(100*(p.original-p.price)/p.original)}% off</span><button className={'wish '+(favorites.includes(p.id)?'wished':'')} onClick={()=>favorite(p)} aria-label={(favorites.includes(p.id)?'Remove from':'Add to')+' wishlist: '+p.name} aria-pressed={favorites.includes(p.id)}>{favorites.includes(p.id)?'♥':'♡'}</button></div>
          <div className="product-content"><span className="product-category">{p.category} · {p.color}</span><button className="product-name" onClick={()=>setDetail(p)}>{p.name}</button><div className="product-bottom"><div className="price"><strong>{money(p.price)}</strong><del>{money(p.original)}</del></div><button className="add-cart" onClick={()=>add(p)} aria-label={'Add '+p.name+' to cart'}>+ <span>Add</span></button></div></div>
        </article>)}</div>}
      </section>
      <section className="benefits"><article><span aria-hidden="true">♧</span><div><strong>Thoughtful selection</strong><p>Eight curated demo products.</p></div></article><article><span aria-hidden="true">◫</span><div><strong>Simple checkout</strong><p>Try a sample order in seconds.</p></div></article><article><span aria-hidden="true">↻</span><div><strong>Shop at your pace</strong><p>Cart and wishlist saved locally.</p></div></article></section>
    </main>
    <footer><div className="wrap footer-main"><div><a href="#" className="brand">nook<span>&</span>co<span className="brand-dot">.</span></a><p>A sample shopping experience built with React.js.</p></div><div><a href="#shop">Shop products</a><a href="#categories">Categories</a><button onClick={()=>setPanel('cart')}>View cart</button></div><p>Fictional store · No real orders or payments</p></div></footer>
    {toast&&!panel&&!detail&&<div className="toast" role="status"><span>✓</span>{toast}<button onClick={()=>setPanel('cart')}>View cart</button></div>}
    {detail&&<Modal title="Product details" onClose={close}><div className="detail-grid"><ProductImage product={detail}/><div><p className="eyebrow">{detail.category} · {detail.color}</p><h2>{detail.name}</h2><div className="price"><strong>{money(detail.price)}</strong><del>{money(detail.original)}</del></div><p>{detail.description}</p><ul>{detail.specs.map(s=><li key={s}>{s}</li>)}</ul><p className="note">Illustrative demo product and pricing.</p><div className="detail-actions"><button className="btn primary" onClick={()=>{add(detail);setDetail(null);setPanel('cart')}}>Add to cart</button><button className="btn outline" onClick={()=>favorite(detail)}>{favorites.includes(detail.id)?'♥ Saved':'♡ Save'}</button></div></div></div></Modal>}
    {panel==='cart'&&<Modal drawer title={'Your cart ('+count+')'} onClose={close}>{count===0?<div className="empty cart-empty"><span className="empty-icon">♧</span><h3>Your cart is empty</h3><p>Add something to see your order summary.</p><button className="btn primary" onClick={close}>Continue shopping</button></div>:<><div className="cart-list">{cartItems.map(({product:p,qty})=><article key={p.id} className="cart-line"><ProductImage product={p}/><div className="line-content"><b>{p.name}</b><small>{p.color}</small><strong>{money(p.price*qty)}</strong><div className="line-controls"><div className="qty-control"><button onClick={()=>changeQty(p.id,-1)} aria-label={'Decrease quantity of '+p.name}>−</button><span aria-live="polite">{qty}</span><button onClick={()=>changeQty(p.id,1)} disabled={qty>=99} aria-label={'Increase quantity of '+p.name}>+</button></div><button className="remove" onClick={()=>remove(p.id)}>Remove</button></div></div></article>)}</div><div className="cart-total"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery</span><b>{shipping?money(shipping):'Free'}</b></div><div className="total"><span>Total</span><b>{money(total)}</b></div><button className="btn primary full" onClick={()=>setPanel('checkout')}>Proceed to demo checkout →</button><p className="note">This is a demonstration. No actual payment.</p></div></>}</Modal>}
    {panel==='checkout'&&<Modal drawer title="Demo checkout" onClose={close}><form className="checkout" onSubmit={placeOrder}><button type="button" className="text-btn" onClick={()=>setPanel('cart')}>← Back to cart</button><div className="checkout-summary"><strong>{count} {count===1?'item':'items'}</strong><strong>{money(total)}</strong></div><p>Use fictional sample details to test the checkout. No address, payment or personal information is stored.</p><label>Customer name<input defaultValue="Demo Customer" required maxLength={80}/></label><label>Delivery city<input defaultValue="Demo City" required maxLength={80}/></label><label>Sample postal code<input defaultValue="000000" inputMode="numeric" pattern="[0-9]{6}" required maxLength={6}/></label><fieldset><legend>Payment method</legend><label className="radio"><input type="radio" checked readOnly/> Simulated payment (no money charged)</label></fieldset><button type="submit" className="btn primary full">Place demo order · {money(total)}</button></form></Modal>}
    {panel==='success'&&order&&<Modal title="Order placed" onClose={close}><div className="empty success"><span className="success-check">✓</span><h3>Thanks for trying Nook & Co.</h3><p>Sample order <strong>{order.number}</strong> was created for {order.count} item(s), totaling {money(order.total)}.</p><p>No real order was sent and no money was charged.</p><button className="btn primary" onClick={()=>{close();setOrder(null)}}>Continue shopping</button></div></Modal>}
  </>
}
