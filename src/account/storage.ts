import { parseDesign } from "../studio/design.ts";
import type { Design } from "../studio/design.ts";

export type Address = { id: string; customerName: string; phone: string; address: string };
export type SavedDesign = { id: string; name: string; updatedAt: string; design: Design };
export const LOCAL_CHANGE = "tmh-account-local-change";
export const accountKey = (id: number | null, section: string) => `tmh-account-v1:${id ?? "guest"}:${section}`;
export function readLocal(key: string): string {
  try { return localStorage.getItem(key) ?? "[]"; } catch { return "[]"; }
}
export function writeLocal(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(LOCAL_CHANGE));
}
function array(raw: string): unknown[] {
  try { const value: unknown = JSON.parse(raw); return Array.isArray(value) ? value : []; } catch { return []; }
}
export function favoriteIds(raw: string): number[] {
  return [...new Set(array(raw).filter((v): v is number => typeof v === "number" && Number.isSafeInteger(v) && v > 0))];
}
export function validateAddress(value: Pick<Address,"customerName"|"phone"|"address">) {
  const customerName=value.customerName.trim(), phone=value.phone.trim(), address=value.address.trim();
  if(customerName.length<2||customerName.length>100) throw new Error("Họ tên từ 2 đến 100 ký tự.");
  if(!/^0\d{9}$/.test(phone)) throw new Error("Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.");
  if(address.length<5||address.length>255) throw new Error("Địa chỉ từ 5 đến 255 ký tự.");
  return {customerName,phone,address};
}
export function addresses(raw: string): Address[] {
  const result: Address[]=[]; const ids=new Set<string>();
  for(const v of array(raw)){try{const a=v as Address;if(!a||typeof a.id!=="string"||!a.id||ids.has(a.id))continue;result.push({id:a.id,...validateAddress(a)});ids.add(a.id);}catch{/* Ignore corrupted entries. */}}
  return result;
}
export function savedDesigns(raw: string): SavedDesign[] {
  const result: SavedDesign[]=[];const ids=new Set<string>();
  for(const v of array(raw)){try{const a=v as SavedDesign;if(!a||typeof a.id!=="string"||!a.id||ids.has(a.id)||typeof a.name!=="string"||!a.name.trim()||a.name.length>100||typeof a.updatedAt!=="string"||!Number.isFinite(Date.parse(a.updatedAt)))continue;result.push({id:a.id,name:a.name,updatedAt:a.updatedAt,design:parseDesign(a.design)});ids.add(a.id);}catch{/* Ignore invalid designs. */}}
  return result;
}
export function saveDesign(id:number, design:Design, name:string, existingId?:string) {
  const key=accountKey(id,"designs"), old=savedDesigns(readLocal(key));
  const trimmed=name.trim();if(!trimmed||trimmed.length>100)throw new Error("Tên thiết kế từ 1 đến 100 ký tự.");
  const record={id:existingId&&old.some(v=>v.id===existingId)?existingId:crypto.randomUUID(),name:trimmed,updatedAt:new Date().toISOString(),design:parseDesign(design)};
  writeLocal(key,[record,...old.filter(v=>v.id!==record.id)]);return record;
}
