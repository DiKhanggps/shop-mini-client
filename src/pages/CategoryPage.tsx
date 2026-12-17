import { useFavorites } from "../account/hooks";
import { useEffect, useState, useRef } from "react";
import { Link, useOutletContext, useParams, useSearchParams } from "react-router";
import ProductCard from "../components/ProductCard";
import PriceRangeFilter from "../components/PriceRangeFilter";
import { ProductSkeleton, StatePanel } from "../components/SystemState";
import type { Product } from "../data/products";
import Pagination from "../components/Pagination";
import type { CategoryState } from "../services/categoryService";
import { getProductPage } from "../services/productService";
import { readPage, writePage } from "../utils/catalogSearchParams";
import { filterProducts, paginateProducts, priceBounds, readFilters } from "../utils/productExperience";
import "../styles/product-experience.css";

const sortOptions=[["suggested","Gợi ý"],["newest","Mới nhất"],["bestseller","Bán chạy"],["price_asc","Giá thấp đến cao"],["price_desc","Giá cao đến thấp"]] as const;

export default function CategoryPage(){
 const {name}=useParams();const categoryName=name||"";const catalog=useOutletContext<CategoryState>();const category=catalog.categories.find(c=>c.name===categoryName);const categoryId=category?.id;
 const [params,setParams]=useSearchParams();const filters=readFilters(params);const requested=readPage(params);
 const {favorites,handleToggleFavorite}=useFavorites();
 const [attempt,setAttempt]=useState(0),[mobileOpen,setMobileOpen]=useState(false);
 const [priceReset,setPriceReset]=useState(0);
 const [result,setResult]=useState<{key:string;products:Product[];error:string}|null>(null);
 const grid=useRef<HTMLDivElement>(null);
 const apiSort=filters.sort==="newest"||filters.sort==="bestseller"?filters.sort:"newest";
 const allowed=!categoryName||categoryId!==undefined;const requestKey=JSON.stringify([categoryId??null,apiSort,attempt]);
 useEffect(()=>{
  if(!allowed)return;const ctrl=new AbortController();
  // Local range filtering needs the complete selected category, not just one page.
  // Fetch bounded pages from the existing API; archive exclusions stay server-side.
  async function load(){const all=new Map<number,Product>();let page=1,total=1;
   do{const response=await getProductPage({categoryId,sort:apiSort,page,limit:50},ctrl.signal);if(ctrl.signal.aborted)return;for(const p of response.items)all.set(p.id,p);total=response.totalPages;page++;}while(page<=total);
   if(!ctrl.signal.aborted)setResult({key:requestKey,products:[...all.values()],error:""});
  }load().catch(e=>{if(!ctrl.signal.aborted)setResult({key:requestKey,products:[],error:e instanceof Error?e.message:"Không tải được sản phẩm."});});return()=>ctrl.abort();
 },[allowed,categoryId,apiSort,attempt,requestKey]);
 const current=result?.key===requestKey?result:null;const all=current?.products??[];const filtered=filterProducts(all,filters,favorites);
 const {page,totalPages,items}=paginateProducts(filtered,requested);const [min,max]=priceBounds(all);
 const search=params.toString();
 useEffect(()=>{if(current&&!current.error&&requested!==page){const next=new URLSearchParams(search);writePage(next,page);setParams(next,{replace:true,preventScrollReset:true,state:{preserveCatalogScroll:true}});}},[current,requested,page,search,setParams]);
 function update(changes:Record<string,string|undefined>){const next=new URLSearchParams(params);for(const [k,v] of Object.entries(changes)){if(v===undefined||v==="")next.delete(k);else next.set(k,v);}if(next.toString()===params.toString())return;writePage(next,1);setParams(next,{preventScrollReset:true,state:{preserveCatalogScroll:true}});}
 function clear(){setPriceReset(v=>v+1);update({q:undefined,minPrice:undefined,maxPrice:undefined,inStockOnly:undefined,favorites:undefined,sort:undefined});}
 const active=Boolean(filters.q||filters.stock||filters.onlyFavorites||filters.min!==undefined||filters.max!==undefined||filters.sort!=="suggested");
 const base=categoryName?"/category/"+encodeURIComponent(categoryName):"/catalog";
 if(categoryName&&catalog.loading)return <div className="container"><ProductSkeleton/></div>;
 if(categoryName&&catalog.error)return <div className="container"><StatePanel kind="error" title="Không tải được danh mục" message={catalog.error} onRetry={catalog.retry}/></div>;
 if(categoryName&&!category)return <div className="container"><StatePanel title="Danh mục không tồn tại"><Link className="system-browse" to="/catalog">Xem tất cả sản phẩm</Link></StatePanel></div>;
 return <div className="container px-catalog">
  <nav className="px-crumb" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link><span>/</span><Link to="/catalog">Sản phẩm</Link>{categoryName&&<><span>/</span><span>{categoryName}</span></>}</nav>
  <div className="px-heading"><div><h1>{categoryName||"Tất cả sản phẩm"}</h1><p role="status">{!current?"Đang tải…":current.error?"Chưa tải được sản phẩm":filtered.length+" sản phẩm"}</p></div><label className="px-sort">Sắp xếp<select value={filters.sort} onChange={e=>update({sort:e.target.value==="suggested"?undefined:e.target.value})}>{sortOptions.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
  <button type="button" className="px-mobile-filter" aria-expanded={mobileOpen} aria-controls="px-filter" onClick={()=>setMobileOpen(v=>!v)}>{mobileOpen?"Ẩn bộ lọc":"Bộ lọc"} {active?"•":""}</button>
  <div className="px-catalog-layout"><aside id="px-filter" className={"px-filter "+(mobileOpen?"px-filter-open":"")} aria-label="Bộ lọc sản phẩm">
   <div className="px-filter-head"><h2>Bộ lọc</h2>{active&&<button onClick={clear} className="px-text">Xóa lọc</button>}</div>
   <details open><summary>Danh mục</summary><nav className="px-category-list"><Link className={!categoryName?"active":""} to="/catalog" aria-current={!categoryName?"page":undefined}>Tất cả</Link>{catalog.categories.map(c=><Link key={c.id} className={c.name===categoryName?"active":""} aria-current={c.name===categoryName?"page":undefined} to={"/category/"+encodeURIComponent(c.name)}>{c.name}</Link>)}</nav></details>
   <details open><summary>Tìm sản phẩm</summary><form className="px-search" key={filters.q} onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);update({q:String(data.get("q")??"").trim().slice(0,200)||undefined});}}><input name="q" aria-label="Từ khóa sản phẩm" defaultValue={filters.q} maxLength={200} placeholder="Tên sản phẩm…"/><button className="px-outline">Tìm</button></form></details>
   {current&&!current.error&&all.length>0&&<details open><summary>Khoảng giá</summary><PriceRangeFilter key={base+":"+min+":"+max+":"+priceReset} min={min} max={max} lower={filters.min} upper={filters.max} onApply={(lo,hi)=>update({minPrice:lo===undefined?undefined:String(lo),maxPrice:hi===undefined?undefined:String(hi)})}/></details>}
   <details open><summary>Tình trạng</summary><div className="px-checks"><label><input type="checkbox" checked={filters.stock} onChange={e=>update({inStockOnly:e.target.checked?"true":undefined})}/> Còn hàng</label><label><input type="checkbox" checked={filters.onlyFavorites} onChange={e=>update({favorites:e.target.checked?"true":undefined})}/> Đã yêu thích</label></div></details>
  </aside><div ref={grid} className="px-results">
   {active&&<div className="px-chips" aria-label="Bộ lọc đang dùng">{filters.q&&<button onClick={()=>update({q:undefined})}>{filters.q} ×</button>}{(filters.min!==undefined||filters.max!==undefined)&&<button onClick={()=>{setPriceReset(v=>v+1);update({minPrice:undefined,maxPrice:undefined});}}>{filters.min?.toLocaleString("vi-VN")??"0"} – {filters.max?.toLocaleString("vi-VN")??"∞"} đ ×</button>}{filters.stock&&<button onClick={()=>update({inStockOnly:undefined})}>Còn hàng ×</button>}{filters.onlyFavorites&&<button onClick={()=>update({favorites:undefined})}>Yêu thích ×</button>}</div>}
   {!current?<ProductSkeleton count={8}/>:current.error?<StatePanel kind="error" title="Không tải được sản phẩm" message={current.error} onRetry={()=>setAttempt(v=>v+1)}/>:!items.length?<StatePanel title="Không tìm thấy sản phẩm" message="Thử thay đổi hoặc xóa bộ lọc."><button className="px-outline" onClick={clear}>Xóa bộ lọc</button></StatePanel>:<><div className="px-product-grid">{items.map(p=><ProductCard key={p.id} product={p} isFavorite={favorites.includes(p.id)} onToggleFavorite={handleToggleFavorite}/>)}</div><Pagination page={page} totalPages={totalPages} onChange={p=>{const next=new URLSearchParams(params);writePage(next,p);setParams(next);requestAnimationFrame(()=>grid.current?.scrollIntoView({block:"start"}));}}/></>}
  </div></div>
 </div>;
}
