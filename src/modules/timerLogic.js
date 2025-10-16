import { useState, useEffect, useRef } from 'react'
import { computeOverBreakSeconds, defaultRequiredSeconds } from '../utils/timeLogic.js'
export function useTimer(){
  const [state, setState] = useState(()=>{try{return JSON.parse(localStorage.getItem('gtp_timer_state'))||{status:'Offline',sessionStart:null,accum:0,breakRecords:[],activeBreak:null}}catch(e){return {status:'Offline',sessionStart:null,accum:0,breakRecords:[],activeBreak:null}}})
  const [events, setEvents] = useState([])
  const tickRef = useRef(null)
  useEffect(()=>{ tickRef.current = setInterval(()=> setState(s=>({...s})),1000); return ()=>clearInterval(tickRef.current) },[])
  useEffect(()=>{ try{ localStorage.setItem('gtp_timer_state', JSON.stringify(state)) }catch(e){} },[state])
  function computeWorked(s){ let acc = s.accum||0; if(s.status==='OnDuty' && s.sessionStart) acc += Math.floor((Date.now() - new Date(s.sessionStart))/1000); return acc }
  function emit(ev){ setEvents(prev=>{ const n = [...prev, ev]; if(n.length>20) n.shift(); return n }) }
  function handleStart(){ setState(prev=>({ ...prev, status:'OnDuty', sessionStart: prev.sessionStart || new Date().toISOString() })); emit('start') }
  function handlePause(){ setState(prev=>{ const add = prev.sessionStart? Math.floor((Date.now()-new Date(prev.sessionStart))/1000):0; return {...prev, status:'Paused', sessionStart:null, accum:(prev.accum||0)+add}}); emit('pause') }
  function handleBeginBreak(){ setState(prev=>{ const add = prev.sessionStart? Math.floor((Date.now()-new Date(prev.sessionStart))/1000):0; if(prev.activeBreak) return prev; return {...prev, status:'Break', sessionStart:null, accum:(prev.accum||0)+add, activeBreak:{type:'break', start:new Date().toISOString()}}}); emit('beginBreak') }
  function handleEndBreak(){ setState(prev=>{ if(!prev.activeBreak) return prev; const now=new Date().toISOString(); const rec = {...prev.activeBreak, end: now}; return {...prev, breakRecords:[...(prev.breakRecords||[]), rec], activeBreak:null, status:'OnDuty', sessionStart:new Date().toISOString()}}); emit('endBreak') }
  function handleBeginLunch(){ setState(prev=>{ const add = prev.sessionStart? Math.floor((Date.now()-new Date(prev.sessionStart))/1000):0; if(prev.activeBreak) return prev; return {...prev, status:'Lunch', sessionStart:null, accum:(prev.accum||0)+add, activeBreak:{type:'lunch', start:new Date().toISOString()}}}); emit('beginLunch') }
  function handleEndLunch(){ setState(prev=>{ if(!prev.activeBreak) return prev; const now=new Date().toISOString(); const rec = {...prev.activeBreak, end:now}; return {...prev, breakRecords:[...(prev.breakRecords||[]), rec], activeBreak:null, status:'OnDuty', sessionStart:new Date().toISOString()}}); emit('endLunch') }
  function handleStop(){ const worked = computeWorked(state); try{ const raw = localStorage.getItem('gtp_sessions')||'[]'; const arr = JSON.parse(raw); arr.unshift({id:'sess_'+Date.now(), start: state.sessionStart||new Date().toISOString(), end: new Date().toISOString(), workedSeconds: worked, breakRecords: state.breakRecords||[], day: new Date().toLocaleDateString()}); localStorage.setItem('gtp_sessions', JSON.stringify(arr.slice(0,500))); }catch(e){} setState({status:'Offline',sessionStart:null,accum:0,breakRecords:[],activeBreak:null}); emit('stop') }
  const worked = computeWorked(state)
  const overBreakSeconds = computeOverBreakSeconds(state.breakRecords||[])
  const required = defaultRequiredSeconds() + overBreakSeconds
  const remaining = Math.max(0, required-worked)
  useEffect(()=>{
    if(worked >= required && required>0) { emit('require-journal'); try{ window.dispatchEvent(new CustomEvent('gtp:require-journal')) }catch(e){} }
    const hrs = worked/3600
    if(hrs>=2 && hrs<2.02) emit('reminder-break-15')
    if(hrs>=4 && hrs<4.02) emit('reminder-lunch-60')
    if(hrs>=6 && hrs<6.02) emit('reminder-break-15-2')
  },[worked, required])
  function formatTime(s){ const h=Math.floor(s/3600); const m=Math.floor((s%3600)/60); const sec=Math.floor(s%60); return String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0') + ':' + String(sec).padStart(2,'0') }
  return {
    status: state.status,
    session: state.sessionStart,
    accum: state.accum,
    breakRecords: state.breakRecords||[],
    activeBreak: state.activeBreak,
    worked,
    required,
    remaining,
    events,
    handleStart, handlePause, handleBeginBreak, handleEndBreak, handleBeginLunch, handleEndLunch, handleStop,
    format: formatTime,
    humanRemaining: Math.floor(remaining/3600) + 'h ' + Math.floor((remaining%3600)/60) + 'm'
  }
}
