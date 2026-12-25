"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useAuth } from "./auth-provider";
type IconName = "search" | "heart" | "bag" | "person" | "arrow" | "close";
function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName,ReactNode> = {
    search: <><circle cx="10.8" cy="10.8" r="6.4"/><path d="m16 16 4 4"/></>,
    heart: <path d="M12 20 4.7 12.5C0 7.7 6.7 2.5 12 7c5.3-4.5 12 0.7 7.3 5.5Z"/>,
    bag: <><path d="M5 8h14l1.5 13h-17L5 8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></>,
    person: <><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>, close: <path d="m6 6 12 12M18 6 6 18"/>,
  };
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
type Suggestion = {label:string;detail:string;href:string;kind:"category"|"product";thumbnail?:string|null};
function PredictiveSearch() {
  const [query,setQuery] = useState("");
  const [focused,setFocused] = useState(false);
  const [suggestions,setSuggestions] = useState<Suggestion[]>([]);
  const [status,setStatus] = useState<"idle"|"loading"|"ready"|"error">("idle");
  const [active,setActive] = useState(-1);
  const form=useRef<HTMLFormElement>(null),input=useRef<HTMLInputElement>(null);
  const trimmed=query.trim(),open=focused&&trimmed.length>=2;
  useEffect(()=>{
    if(!focused||trimmed.length<2)return;
    const controller=new AbortController(); setStatus("loading");setSuggestions([]);setActive(-1);
    const timer=window.setTimeout(async()=>{
      try {const response=await fetch(`/api/catalog-suggestions?q=${encodeURIComponent(trimmed)}`,{signal:controller.signal}); if(!response.ok)throw new Error("Unavailable"); const data=(await response.json()) as {suggestions:Suggestion[]}; if(controller.signal.aborted)return;setSuggestions(data.suggestions);setStatus("ready");}
      catch{if(!controller.signal.aborted)setStatus("error");}
    },190);
    return()=>{window.clearTimeout(timer);controller.abort();};
  },[trimmed,focused]);
  useEffect(()=>{const outside=(e:PointerEvent)=>{if(!form.current?.contains(e.target as Node))setFocused(false);};document.addEventListener("pointerdown",outside);return()=>document.removeEventListener("pointerdown",outside);},[]);
  const choices:Suggestion[]=[...suggestions,{label:`See all results for “${trimmed}”`,href:`/?q=${encodeURIComponent(trimmed)}#catalog-browser`,detail:"",kind:"category"}];
  function keydown(event:KeyboardEvent<HTMLInputElement>){
    if(event.key==="Escape"){event.preventDefault();setFocused(false);setActive(-1);}
    else if(trimmed.length>=2&&["ArrowDown","ArrowUp"].includes(event.key)){event.preventDefault();if(!focused){setFocused(true);return;} const count=choices.length;setActive(current=>event.key==="ArrowDown"?(current+1)%count:(current<=0?count-1:current-1));}
    else if(event.key==="Enter"&&open&&active>=0&&choices[active]){event.preventDefault();window.location.assign(choices[active].href);}
  }
  return <form className="eshop-search" role="search" method="get" action="/#catalog-browser" ref={form} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}>
      <div className="eshop-search-row"><button type="submit" aria-label="Submit product search" className="eshop-search-icon"><Icon name="search"/></button>
      <input ref={input} type="search" name="q" autoComplete="off" role="combobox" aria-label="Find home goods" aria-expanded={open} aria-controls={open?"eshop-search-options":undefined} aria-autocomplete="list" aria-activedescendant={open&&active>=0?`eshop-result-${active}`:undefined} maxLength={100} placeholder="Find curtains, rails, hooks…" value={query} onFocus={()=>setFocused(true)} onChange={e=>{setQuery(e.target.value);setFocused(true);setSuggestions([]);setStatus("loading");setActive(-1);}} onKeyDown={keydown}/>
      {query&&<button type="button" className="eshop-search-icon" aria-label="Clear search" onClick={()=>{setQuery("");setStatus("idle");input.current?.focus();}}><Icon name="close"/></button>}</div>
      {open&&<div className="eshop-search-panel"><p className="eshop-search-status" role="status">{status==="loading"?"Looking for matches…":status==="error"?"Suggestions are unavailable. Try the full search.":suggestions.length?"Suggested matches":"No suggestions yet"}</p>
      <ul role="listbox" aria-label="Search suggestions" id="eshop-search-options">{choices.map((item,index)=><li role="option" key={item.href} id={`eshop-result-${index}`} aria-selected={active===index} onPointerEnter={()=>setActive(index)}><a href={item.href} tabIndex={-1} className={index===suggestions.length?"eshop-all-results":""}>{item.thumbnail&&<img className="eshop-suggestion-thumbnail" src={item.thumbnail} width="48" height="48" alt="" decoding="async"/>}<span className="eshop-suggestion-label"><strong>{item.label}</strong>{item.detail&&<small>{item.detail}</small>}</span><Icon name="arrow"/></a></li>)}</ul></div>}
    </form>;
}
export function StoreHeader(){
  const [open,setOpen]=useState(false),[dismissed,setDismissed]=useState(false);const {state}=useAuth();const button=useRef<HTMLButtonElement>(null),panel=useRef<HTMLElement>(null);
  useEffect(()=>{try{setDismissed(sessionStorage.getItem("eshop-dismiss-signin")==="yes");}catch{}},[]);
  useEffect(()=>{if(!open)return;const key=(e:globalThis.KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);button.current?.focus();}};const frame=requestAnimationFrame(()=>panel.current?.querySelector("a")?.focus());const outside=(e:PointerEvent|FocusEvent)=>{const target=e.target as Node;if(!panel.current?.contains(target)&&!button.current?.contains(target))setOpen(false);};document.addEventListener("keydown",key);document.addEventListener("pointerdown",outside);document.addEventListener("focusin",outside);return()=>{cancelAnimationFrame(frame);document.removeEventListener("keydown",key);document.removeEventListener("pointerdown",outside);document.removeEventListener("focusin",outside);};},[open]);
  function dismissInvitation(){setDismissed(true);try{sessionStorage.setItem("eshop-dismiss-signin","yes");}catch{}}
  return <header className="eshop-head"><div className="eshop-head-inner">
    <button className="eshop-menu-button" ref={button} type="button" aria-label={open?"Close shop menu":"Open shop menu"} aria-expanded={open} aria-controls="eshop-navigation-panel" onClick={()=>setOpen(!open)}><span className="eshop-menu-glyph"><i/><i/></span><span>Menu</span></button>
    <a className="eshop-wordmark" href="/" aria-label="Eshop home">Eshop<span>.</span></a><PredictiveSearch/>
    <div className="eshop-actions">{state.status!=="session_established"&&<a className="eshop-account" href="/login" aria-label="Optional account sign in"><Icon name="person"/></a>}<a href="/wishlist" aria-label="Open wishlist"><Icon name="heart"/></a><a href="/cart" aria-label="Open cart"><Icon name="bag"/></a></div>
    <nav className={`eshop-navigation ${open?"is-open":""}`} ref={panel} id="eshop-navigation-panel" aria-label="Shop menu" inert={!open} aria-hidden={!open}><p className="eshop-menu-label">Explore the shop</p><a href="/#catalog-browser" onClick={()=>setOpen(false)}>Shop the collection <Icon name="arrow"/></a><a href="/#fitting-notes" onClick={()=>setOpen(false)}>Find your fit <Icon name="arrow"/></a><a href="/wishlist" onClick={()=>setOpen(false)}>Saved items <Icon name="heart"/></a><a href="/cart" onClick={()=>setOpen(false)}>Shopping bag <Icon name="bag"/></a>
    {state.status!=="session_established"&&!dismissed&&<div className="eshop-invitation"><p>Browse freely. Sign in when you're ready to place an order.</p><div><a href="/login">Sign in</a><button type="button" onClick={dismissInvitation}>Not now</button></div></div>}</nav></div></header>;
}
