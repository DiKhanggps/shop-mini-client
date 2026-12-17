import type { Design } from './design';
export interface StudioScene { update(design:Design):void; selection(id:string|null):void; fit():void; setView(view:'3d'|'top'):void; setGrid(v:boolean):void; setNight(v:boolean):void; zoom(f:number):void; capture():string; dispose():void; }
export function createScene(host:HTMLElement, callbacks:{ select(id:string|null):void; move(id:string,x:number,z:number):void; error(message:string):void }):StudioScene;
