"use client";
import {useEffect,useState} from "react";
export default function Minuteur({reste,formId}){
const [r,setR]=useState(reste);
useEffect(()=>{const fin=Date.now()+reste*1000;const t=setInterval(()=>{const s=Math.max(0,Math.round((fin-Date.now())/1000));setR(s);if(s===0){clearInterval(t);document.getElementById(formId)?.requestSubmit()}},1000);return()=>clearInterval(t)},[reste,formId]);
const m=String(Math.floor(r/60)).padStart(2,"0"),s=String(r%60).padStart(2,"0");
return <div role="timer" className={`sticky top-0 z-10 rounded-2xl p-3 text-center font-titre text-2xl font-bold ${r<300?"bg-soleil text-nuit":"bg-nuit text-white"}`}>⏱ {m}:{s}</div>}
