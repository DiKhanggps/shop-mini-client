import { useCallback, useSyncExternalStore } from "react";
import { useAuth } from "../hooks/useAuth";
import { accountKey, favoriteIds, LOCAL_CHANGE, readLocal, writeLocal } from "./storage";

function subscribe(callback:()=>void) {
  window.addEventListener("storage",callback);window.addEventListener(LOCAL_CHANGE,callback);
  return ()=>{window.removeEventListener("storage",callback);window.removeEventListener(LOCAL_CHANGE,callback);};
}
export function useLocalAccount(section:string) {
  const {user,loading}=useAuth();
  const key=accountKey(user?.id??null,section);
  const snapshot=useSyncExternalStore(subscribe,()=>readLocal(key),()=>"[]");
  return {key,raw:snapshot,loading};
}
export function useFavorites() {
  const {key,raw,loading}=useLocalAccount("favorites");
  const toggle=useCallback((id:number)=>{
    if(loading)return;
    const current=favoriteIds(readLocal(key));
    try {writeLocal(key,current.includes(id)?current.filter(v=>v!==id):[...current,id]);}
    catch {window.alert("Không thể lưu yêu thích trên trình duyệt này.");}
  },[key,loading]);
  return {favorites:favoriteIds(raw),handleToggleFavorite:toggle};
}
