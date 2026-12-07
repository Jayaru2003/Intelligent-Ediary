import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BookOpen, CalendarDays, Clock3, FilePlus2, Heart, Lightbulb, Pencil, Search, Sparkles, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { deleteEntry, createEntry, updateEntry } from "../api/entries";
import { getErrorMessage } from "../api/client";
import { EntryForm } from "../components/EntryForm";
import { Button, EmptyState, ErrorState, LoadingState, Panel } from "../components/Primitives";
import { useEntries, useMoods, recordKeys } from "../hooks/useRecords";
import type { DiaryEntry, EntryCreate, EntryUpdate } from "../types";
import { formatDate, localDateKey, relativeDate } from "../utils/dates";

const moodFaces=["😔","😕","😐","🙂","😊"], moodWords=["Rough","Low","Okay","Good","Great"];
function mondayOf(date:Date){const d=new Date(date);d.setDate(d.getDate()-((d.getDay()+6)%7));d.setHours(0,0,0,0);return d;}

export function DiaryPage(){
 const queryClient=useQueryClient(), entriesQuery=useEntries(), moodsQuery=useMoods();
 const [showForm,setShowForm]=useState(true),[editing,setEditing]=useState<DiaryEntry|null>(null),[search,setSearch]=useState(""),[dateFilter,setDateFilter]=useState("");
 const createMutation=useMutation({mutationFn:createEntry,onSuccess:()=>{void queryClient.invalidateQueries({queryKey:recordKeys.entries});void queryClient.invalidateQueries({queryKey:recordKeys.dashboard});void queryClient.invalidateQueries({queryKey:recordKeys.insights});}});
 const updateMutation=useMutation({mutationFn:({id,payload}:{id:string;payload:EntryUpdate})=>updateEntry(id,payload),onSuccess:()=>{void queryClient.invalidateQueries({queryKey:recordKeys.entries});void queryClient.invalidateQueries({queryKey:recordKeys.dashboard});void queryClient.invalidateQueries({queryKey:recordKeys.insights});}});
 const deleteMutation=useMutation({mutationFn:deleteEntry,onSuccess:()=>{void queryClient.invalidateQueries({queryKey:recordKeys.entries});void queryClient.invalidateQueries({queryKey:recordKeys.dashboard});void queryClient.invalidateQueries({queryKey:recordKeys.insights});}});
 const entries=useMemo(()=>{const term=search.trim().toLocaleLowerCase();return [...(entriesQuery.data??[])].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)).filter(e=>!term||`${e.title} ${e.content}`.toLocaleLowerCase().includes(term)).filter(e=>!dateFilter||localDateKey(e.created_at)===dateFilter);},[entriesQuery.data,search,dateFilter]);
 const moods=[...(moodsQuery.data??[])].sort((a,b)=>Date.parse(a.created_at)-Date.parse(b.created_at)), now=new Date(),todayKey=localDateKey(now),todayMood=moods.find(m=>localDateKey(m.created_at)===todayKey),weekStart=mondayOf(now),week=Array.from({length:7},(_,i)=>{const date=new Date(weekStart);date.setDate(date.getDate()+i);return {date,mood:moods.filter(m=>localDateKey(m.created_at)===localDateKey(date)).at(-1)};});
 async function saveEntry(payload:EntryCreate|EntryUpdate){if(editing)await updateMutation.mutateAsync({id:editing.id,payload:payload as EntryUpdate});else await createMutation.mutateAsync(payload as EntryCreate);setEditing(null);setShowForm(false);}
 function closeForm(){setShowForm(false);setEditing(null);}
 async function removeEntry(entry:DiaryEntry){if(window.confirm("Delete this diary entry? You can’t undo this action."))await deleteMutation.mutateAsync(entry.id);}
 if(entriesQuery.isPending||moodsQuery.isPending)return <LoadingState label="Opening your diary…"/>;
 if(entriesQuery.isError||moodsQuery.isError)return <ErrorState message={getErrorMessage(entriesQuery.error??moodsQuery.error)} onRetry={()=>{void entriesQuery.refetch();void moodsQuery.refetch();}}/>;
 return <div className="diary-page">
  <div className="diary-layout"><main className="diary-main">
   {showForm?<Panel className="diary-composer"><div className="composer-heading"><span className="composer-icon"><Pencil size={25}/></span><div><h1>{editing?"Edit Diary Entry":"Create Diary Entry"}</h1><p>Write down your thoughts, feelings and experiences…</p></div><span className="composer-date"><CalendarDays size={16}/>{formatDate(now.toISOString(),{weekday:"short",month:"short",day:"numeric",year:"numeric"})}</span></div><EntryForm entry={editing??undefined} saving={createMutation.isPending||updateMutation.isPending} onSave={saveEntry} onCancel={closeForm}/></Panel>:<div className="diary-page-title"><div><p className="diary-eyebrow">A PLACE FOR YOUR THOUGHTS</p><h1>Your diary</h1><p>Write it down, come back to it, and notice what matters.</p></div><Button onClick={()=>{setEditing(null);setShowForm(true);}}><FilePlus2 size={16}/> New entry</Button></div>}
   <section className="diary-list-section"><div className="diary-list-heading"><div><h2>Recent diary entries</h2><p>Your thoughts, captured along the way</p></div><span>{entries.length} {entries.length===1?"entry":"entries"}</span></div>
    <div className="diary-filters"><label className="diary-search"><Search size={16}/><input aria-label="Search your entries" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your entries…"/></label><input aria-label="Filter entries by date" type="date" value={dateFilter} onChange={e=>setDateFilter(e.target.value)}/></div>
    {entries.length===0?<EmptyState icon={<BookOpen size={20}/>} title={search||dateFilter?"No entries found":"Your first page is waiting"} description={search||dateFilter?"Try another search or date, or clear the filters.":"A few honest words are enough. Start with what’s on your mind today."} action={!search&&!dateFilter?<Button onClick={()=>setShowForm(true)}>Write your first entry</Button>:undefined}/>:<div className="diary-entry-list">{entries.map(entry=><Panel key={entry.id} className="diary-entry-card"><button className="diary-entry-body" onClick={()=>{setEditing(entry);setShowForm(true);window.scrollTo({top:0,behavior:"smooth"});}}><span className="diary-entry-date"><CalendarDays size={13}/>{formatDate(entry.created_at)} <span>·</span><Clock3 size={13}/>{relativeDate(entry.created_at)}</span><strong>{entry.title||"Untitled entry"}</strong><span className="diary-entry-text">{entry.content}</span></button><div className="diary-entry-actions"><button aria-label={`Edit ${entry.title||"entry"}`} onClick={()=>{setEditing(entry);setShowForm(true);window.scrollTo({top:0,behavior:"smooth"});}}><Pencil size={15}/></button><button aria-label={`Delete ${entry.title||"entry"}`} onClick={()=>void removeEntry(entry)} disabled={deleteMutation.isPending}><Trash2 size={15}/></button></div></Panel>)}</div>}
    {deleteMutation.isError&&<p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{getErrorMessage(deleteMutation.error)}</p>}
   </section>
  </main><aside className="diary-aside">
   <Panel className="diary-mood-today"><div className="diary-aside-title"><span className="mood-face">{todayMood?moodFaces[todayMood.score-1]:"🙂"}</span><strong>Your Mood Today</strong></div><h2>{todayMood?moodWords[todayMood.score-1]:"Check in"}</h2><p>{todayMood?"Thanks for taking a moment for yourself.":"How are you feeling today?"}</p><Link to="/mood">{todayMood?"View mood notes":"Add a mood check-in"} <ArrowRight size={14}/></Link></Panel>
   <Panel className="diary-mood-trend"><div className="diary-aside-title"><strong>Weekly Mood Trend</strong><Heart size={17}/></div><div className="diary-mini-chart"><div className="mini-grid"><i/><i/><i/><i/></div><svg viewBox="0 0 280 105" preserveAspectRatio="none" aria-label="Mood trend chart"><polyline points={week.map((d,i)=>`${10+i*43},${88-(d.mood?(d.mood.score-1)*16:5)}`).join(" ")} fill="none" stroke="#8052ec" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{week.map((d,i)=><circle key={i} cx={10+i*43} cy={88-(d.mood?(d.mood.score-1)*16:5)} r="4" fill="#8052ec" stroke="white" strokeWidth="2"/>)}</svg></div><div className="mini-days">{week.map(d=><span key={d.date.toISOString()}>{d.date.toLocaleDateString(undefined,{weekday:"short"})}</span>)}</div></Panel>
   <Panel className="diary-inspiration"><div className="diary-aside-title"><Lightbulb size={18}/><strong>A gentle prompt</strong></div><p>What’s one small moment from today you’d like to remember?</p><Link to="#entry-title" onClick={()=>{setShowForm(true);setEditing(null);}}>Start writing <ArrowRight size={14}/></Link></Panel>
   <Panel className="diary-streak"><div><span className="streak-flame">✦</span><strong>Your writing</strong></div><h2>{entries.filter(e=>Date.parse(e.created_at)>=weekStart.getTime()).length} <small>entries this week</small></h2><p>Each reflection is a step toward knowing yourself.</p><Sparkles className="streak-spark" size={22}/></Panel>
  </aside></div>
 </div>;
}
