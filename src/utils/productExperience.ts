import type { Product } from "../data/products.ts";
export const PAGE_SIZE = 8;
export type CatalogSort = "suggested" | "newest" | "price_asc" | "price_desc" | "bestseller";
export const sorts: CatalogSort[] = ["suggested","newest","price_asc","price_desc","bestseller"];
export const readSort = (v:string|null):CatalogSort => sorts.find(s=>s===v) ?? "suggested";
export const normalizeKeyword = (v:string) => v.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").trim();
export function readPrice(v:string|null):number|undefined {
  if(v===null||!/^\d+$/.test(v))return undefined;
  const n=Number(v);return Number.isSafeInteger(n)&&n>=0?n:undefined;
}
export function priceBounds(products:Product[]):[number,number] {
  let min=Infinity,max=0;
  for(const p of products){if(Number.isFinite(p.price)&&p.price>=0){min=Math.min(min,p.price);max=Math.max(max,p.price);}}
  return [Number.isFinite(min)?min:0,max];
}
export function readFilters(params:URLSearchParams) {
  let min=readPrice(params.get("minPrice")),max=readPrice(params.get("maxPrice"));
  if(min!==undefined&&max!==undefined&&min>max)[min,max]=[max,min];
  return {min,max,q:(params.get("q")??"").slice(0,200),stock:params.get("inStockOnly")==="true",onlyFavorites:params.get("favorites")==="true",sort:readSort(params.get("sort"))};
}
export function filterProducts(products:Product[],f:ReturnType<typeof readFilters>,favorites:number[]) {
  const ids=new Set(favorites),q=normalizeKeyword(f.q);
  const result=products.filter(p=>{
    if((f.min!==undefined&&p.price<f.min)||(f.max!==undefined&&p.price>f.max))return false;
    if(f.stock&&p.stock<=0)return false;
    if(f.onlyFavorites&&!ids.has(p.id))return false;
    return !q||normalizeKeyword(p.name+" "+p.category+" "+(p.description??"")).includes(q);
  });
  if(f.sort==="price_asc"||f.sort==="price_desc")result.sort((a,b)=>(f.sort==="price_asc"?a.price-b.price:b.price-a.price)||a.id-b.id);
  // Newest and bestseller preserve actual API order, not fabricated sales metrics.
  if(f.sort==="suggested")result.sort((a,b)=>a.id-b.id);
  return result;
}
export function paginateProducts<T>(items:T[],requested:number){
  const totalPages=Math.max(1,Math.ceil(items.length/PAGE_SIZE));const page=Math.min(Math.max(1,Math.trunc(requested)||1),totalPages);
  return {page,totalPages,items:items.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE)};
}
export function normalizeImages(images:string[],fallback?:string):string[]{
  return [...new Set([...(images??[]),fallback??""].filter(v=>typeof v==="string"&&v.trim().length>0))];
}
export function nextImage(active:number,delta:number,count:number){return count>0?((active+delta)%count+count)%count:0;}
export function limitQuantity(qty:number,stock:number,cartQty:number){
  const remaining=Math.max(0,Math.min(stock,99)-cartQty);
  return {remaining,selected:Math.max(1,Math.min(Math.max(1,remaining),Math.trunc(qty)||1))};
}
