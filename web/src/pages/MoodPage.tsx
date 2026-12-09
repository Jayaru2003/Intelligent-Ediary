import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Activity, ArrowRight, CalendarDays, CheckCircle2, Heart, Lightbulb, Sparkles, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

import { createMood } from "../api/moods";
import { getErrorMessage } from "../api/client";
import { DIARY_MOOD_OPTIONS } from "../components/EntryForm";
import { MoodForm } from "../components/MoodForm";
import { EmptyState, ErrorState, LoadingState, Panel } from "../components/Primitives";
import { recordKeys, useMoods } from "../hooks/useRecords";
import type { MoodCreate, MoodRecord } from "../types";
import { formatDate, localDateKey } from "../utils/dates";

const scoreForMood: Record<string, number> = { Sad: 1, Angry: 1, Stressed: 2, Calm: 4, Happy: 4, Excited: 5 };
function mondayOf(date: Date) { const d = new Date(date); d.setHours(0,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d; }
function emojiFor(mood: string | null) { return DIARY_MOOD_OPTIONS.find((item) => item.id === mood)?.emoji ?? "🙂"; }
function averageScore(records: MoodRecord[]) { return records.length ? records.reduce((sum, item) => sum + item.score, 0) / records.length : 0; }

export function MoodPage() {
  const queryClient = useQueryClient();
  const moodsQuery = useMoods();
  const createMutation = useMutation({
    mutationFn: createMood,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recordKeys.moods });
      void queryClient.invalidateQueries({ queryKey: recordKeys.dashboard });
      void queryClient.invalidateQueries({ queryKey: recordKeys.insights });
    },
  });
  const moods = useMemo(() => [...(moodsQuery.data ?? [])].sort((a,b) => Date.parse(b.created_at)-Date.parse(a.created_at)), [moodsQuery.data]);
  async function saveMood(payload: MoodCreate) { await createMutation.mutateAsync(payload); }
  if (moodsQuery.isPending) return <LoadingState label="Checking in with your recent moods…" />;
  if (moodsQuery.isError) return <ErrorState message={getErrorMessage(moodsQuery.error)} onRetry={() => void moodsQuery.refetch()} />;

  const now = new Date(), todayKey = localDateKey(now), todayMood = moods.find((record) => localDateKey(record.created_at) === todayKey);
  const weekStart = mondayOf(now);
  const week = Array.from({ length: 7 }, (_, index) => { const date = new Date(weekStart); date.setDate(date.getDate()+index); const dayRecords=moods.filter((record)=>localDateKey(record.created_at)===localDateKey(date)); return { date, record: dayRecords[0] }; });
  const weekRecords = moods.filter((record) => Date.parse(record.created_at) >= weekStart.getTime());
  const points = week.map((day,index) => `${12+index*42},${95-(day.record ? (day.record.score-1)*18 : 4)}`).join(" ");
  const average = averageScore(weekRecords), averageMood = average ? DIARY_MOOD_OPTIONS.find((item) => scoreForMood[item.id] === Math.round(average))?.label ?? "Okay" : "No check-ins yet";
  const moodCounts = DIARY_MOOD_OPTIONS.map((mood) => ({ ...mood, count: moods.filter((record) => record.mood === mood.id).length })).sort((a,b)=>b.count-a.count);
  const weeklyMessage = weekRecords.length ? average >= 4 ? "You’ve had some brighter moments this week. Keep noticing what helps." : average >= 3 ? "You’ve made space to check in with yourself this week. That matters." : "This week has had some harder moments. Be gentle with yourself." : "A quick check-in can help you notice how your week is unfolding.";

  return <div className="mood-page">
    <section className="mood-page-hero"><div className="mood-hero-icon"><Heart size={23}/></div><div><p className="mood-hero-kicker">NOTICE, WITHOUT JUDGING</p><h1>Your Mood Tracker</h1><p>Check in with yourself and notice how your days are taking shape.</p></div><span className="mood-hero-date"><CalendarDays size={16}/>{formatDate(now.toISOString(), { weekday:"short", month:"short", day:"numeric", year:"numeric" })}</span></section>
    <div className="mood-tracker-grid"><main className="mood-tracker-main">
      <Panel className="mood-checkin-panel"><div className="mood-section-head"><div><span className="mood-section-icon"><Activity size={18}/></span><div><h2>How are you feeling today?</h2><p>No right answer. Just notice where you are.</p></div></div><span className="mood-today-chip">Today</span></div><MoodForm key={todayMood?.id ?? "new-checkin"} saving={createMutation.isPending} onSave={saveMood} /></Panel>
      <Panel className="mood-history-panel"><div className="mood-section-head"><div><span className="mood-section-icon"><CalendarDays size={18}/></span><div><h2>Recent check-ins</h2><p>A gentle look back at how you’ve been feeling</p></div></div><span className="mood-total-chip">{moods.length} total</span></div>
        {moods.length===0?<EmptyState icon={<Heart size={20}/>} title="Your mood history starts here" description="Check in whenever you like. A quick note can help you remember the shape of a day."/>:<div className="mood-history-list">{moods.slice(0,8).map((record)=><article className="mood-history-item" key={record.id}><span className="mood-history-face">{emojiFor(record.mood)}</span><div className="mood-history-content"><div><strong>{record.mood??"Mood check-in"}</strong><span> · </span><time>{formatDate(record.created_at)}</time></div>{record.note&&<p>{record.note}</p>}</div><span className="mood-score-pill">{record.score}/5</span></article>)}</div>}
      </Panel>
    </main><aside className="mood-tracker-aside">
      <Panel className="mood-today-card"><div className="mood-today-head"><span>{emojiFor(todayMood?.mood??null)}</span><strong>Your Mood Today</strong></div><h2>{todayMood?.mood??"Not checked in"}</h2><p>{todayMood ? "Thanks for taking a moment for yourself." : "A small check-in is a good place to start."}</p>{todayMood?.note&&<blockquote>“{todayMood.note}”</blockquote>}</Panel>
      <Panel className="mood-trend-card"><div className="mood-aside-title"><div><h2>Weekly Mood Trend</h2><p>Your check-ins this week</p></div><TrendingUp size={18}/></div><div className="mood-trend-graph"><div className="mood-trend-grid">{[0,1,2,3,4].map((line)=><i key={line}/>)}</div><svg viewBox="0 0 276 105" preserveAspectRatio="none" role="img" aria-label="Mood trend over the current week"><polyline points={points} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{week.map((day,index)=>day.record&&<circle key={day.date.toISOString()} cx={12+index*42} cy={95-(day.record.score-1)*18} r="4.5" fill="currentColor" stroke="white" strokeWidth="2"/> )}</svg></div><div className="mood-trend-days">{week.map((day)=><span key={day.date.toISOString()}>{day.date.toLocaleDateString(undefined,{weekday:"short"})}</span>)}</div><div className="mood-trend-foot"><span>{weekRecords.length} check-ins</span><strong>{average?`Average: ${averageMood}`:"Start your week"}</strong></div></Panel>
      <Panel className="mood-insight-card"><div className="mood-aside-title"><div><span className="mood-insight-icon"><Lightbulb size={17}/></span><h2>A little insight</h2></div><Sparkles size={17}/></div><p>{weeklyMessage}</p><Link to="/insights">Explore your insights <ArrowRight size={14}/></Link></Panel>
      <Panel className="mood-pattern-card"><div className="mood-aside-title"><div><CheckCircle2 size={17}/><h2>Your mood patterns</h2></div><span>{moods.length} logs</span></div>{moods.length?<div className="mood-pattern-list">{moodCounts.slice(0,4).map((mood)=><div key={mood.id}><span>{mood.emoji}</span><strong>{mood.label}</strong><div><i style={{width:`${moods.length?Math.max(5,mood.count/moods.length*100):0}%`}}/></div><small>{mood.count}</small></div>)}</div>:<p>Add a few check-ins to see which moods have appeared most often.</p>}</Panel>
    </aside></div>
    <p className="mood-page-note"><Sparkles size={14}/> Mood scores are personal snapshots, not a diagnosis. Every feeling has a place here.</p>
  </div>;
}
