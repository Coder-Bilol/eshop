"use client";
import {useEffect,useRef} from "react";
export function RoomPlate(){
 const box=useRef<HTMLElement>(null);
 useEffect(()=>{
  const el=box.current;if(!el)return;
  const fine=window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let frame=0,dx=0,dy=0,bounds:DOMRect|undefined;
  const write=()=>{frame=0;el.style.setProperty("--room-x",dx+"px");el.style.setProperty("--room-y",dy+"px");};
  const reset=()=>{cancelAnimationFrame(frame);frame=0;dx=0;dy=0;bounds=undefined;write();};
  const enter=()=>{bounds=el.getBoundingClientRect();};
  const move=(e:PointerEvent)=>{if(!fine.matches||e.pointerType!=="mouse")return;if(!bounds)enter();if(!bounds)return;dx=Math.max(-4,Math.min(4,8*((e.clientX-bounds.left)/bounds.width-.5)));dy=Math.max(-3,Math.min(3,6*((e.clientY-bounds.top)/bounds.height-.5)));if(!frame)frame=requestAnimationFrame(write);};
  el.addEventListener("pointerenter",enter);el.addEventListener("pointermove",move,{passive:true});el.addEventListener("pointerleave",reset);fine.addEventListener("change",reset);
  return()=>{cancelAnimationFrame(frame);el.removeEventListener("pointerenter",enter);el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",reset);fine.removeEventListener("change",reset);};
 },[]);
 return <figure className="roomPlate" ref={box}><picture><source media="(max-width: 700px)" srcSet="/atelier/hero-curtain-small.webp"/><img src="/atelier/hero-curtain.webp" width="1280" height="800" alt="Sunlit window with terracotta curtains on a brass rod" fetchPriority="high"/></picture><figcaption><span className="plateDot" aria-hidden="true"/>Window study <span className="plateDivider" aria-hidden="true"/> Interior illustration</figcaption></figure>;
}
