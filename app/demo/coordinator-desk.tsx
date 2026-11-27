"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, MapPin, Package, UsersRound, LayoutDashboard, RotateCcw } from "lucide-react";
import { guideStep, demoImpact } from "../../lib/demo-guide";
import { Brand, Status } from "../../components/ui";
import { rankedBackups, eligibility, localInput, minutesLeft, rescueStatus, type DemoState, type Role } from "../../lib/rescue";

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function CoordinatorDesk() {
  const [state, setState] = useState<DemoState | null>(null);
  const [role, setRole] = useState<Role>("coordinator");
  const [actor, setActor] = useState("maya");
  const [selected, setSelected] = useState("");
  const [candidate, setCandidate] = useState("maya");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resolve, setResolve] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const mode = new URLSearchParams(window.location.search).get("tour");
        const response = await fetch("/api/rescues" + (mode === "recovery" || mode === "no-backup" ? "?tour=" + mode : ""), { cache: "no-store" });
        if (!response.ok) throw new Error("Unable to load the shift. Refresh to retry.");
        const next: DemoState = await response.json();
        if (active) setState(previous => !previous || next.revision >= previous.revision ? next : previous);
      } catch (failure) { if (active) setError((failure as Error).message); }
    }
    void refresh();
    const interval = setInterval(refresh, 5000);
    window.addEventListener("focus", refresh);
    return () => { active = false; clearInterval(interval); window.removeEventListener("focus", refresh); };
  }, []);

  async function act(action: string, values: Record<string, unknown> = {}) {
    if (!state || busy) return false;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/rescues", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, role, revision: state.revision, rescueId: selectedRescue?.id, ...values }),
      });
      const next = await response.json();
      if (!response.ok) {
        const latest = await fetch("/api/rescues", { cache: "no-store" });
        if (latest.ok) setState(await latest.json());
        throw new Error(next.error);
      }
      setState(next);
      setNotice("Changes saved.");
      if (action === "create" || action === "reset" || action === "start") setSelected(next.rescues[0]?.id || "");
      if (action === "reset" || action === "start") { setConfirmReset(false); setResolve(false); setCandidate("maya"); }
      return true;
    } catch (failure) { setError((failure as Error).message); return false; }
    finally { setBusy(false); }
  }

  const selectedRescue = state?.rescues.find(item => item.id === selected) ?? state?.rescues[0];
  const status = state && selectedRescue ? rescueStatus(state, selectedRescue) : "";
  const urgent = status === "At risk" || status === "Needs attention";
  const assignee = state?.volunteers.find(person => person.id === selectedRescue?.volunteerId);
  const waiting = selectedRescue && ["listed", "offered"].includes(selectedRescue.phase);
  const candidatePerson = state?.volunteers.find(person => person.id === candidate);
  const candidateReason = state && selectedRescue && candidatePerson ? eligibility(state, selectedRescue, candidatePerson) : "Choose a volunteer";
  const isMine = selectedRescue?.volunteerId === actor;
  const defaultDeadline = state ? localInput(new Date(Date.parse(state.now) + 25 * 60000).toISOString()) : "";
  const guide = state ? guideStep(state) : null;
  const impact = state ? demoImpact(state) : { meals: 0, deliveries: 0, recoveries: 0 };

  useEffect(() => {
    if (!guide) return;
    setRole(guide.role);
    setActor(guide.actor);
    setCandidate(guide.candidate);
  }, [guide?.number, guide?.role, guide?.actor, guide?.candidate]);

  function showNextAction() {
    if (!guide) return;
    setRole(guide.role);
    setActor(guide.actor);
    requestAnimationFrame(() => {
      const target = document.getElementById(guide.target);
      target?.scrollIntoView({ behavior: "instant", block: "start" });
      target?.focus({ preventScroll: true });
    });
  }

  async function createListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const saved = await act("create", {
      quantity: Number(data.get("quantity")), location: data.get("location"),
      deadline: new Date(String(data.get("deadline"))).toISOString(),
      destination: data.get("destination"), notes: data.get("notes"),
    });
    if (saved) form.reset();
  }

  return (
    <div className="desk">
      <a href="#desk-main" className="skip-link">Skip to rescue workflow</a>
      <aside className="desk-sidebar">
        <Brand />
        <div className="desk-sidebar-body">
          <p className="eyebrow desk-nav-label">Campus rescue desk</p>
          <nav className="desk-nav" aria-label="Rescue desk">
            <a href="#today" aria-current="page"><LayoutDashboard size={18} aria-hidden="true" /> Today</a>
            <a href="#listings"><CalendarDays size={18} aria-hidden="true" /> Listings</a>
            <a href="#history"><Clock3 size={18} aria-hidden="true" /> Event history</a>
          </nav>
        </div>
        <div className="desk-sidebar-bottom">
          <div className="desk-campus"><span className="campus-initials">WC</span><div><strong>Westbridge Campus</strong><span>Demonstration program</span></div></div>
          <Link href="/" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Back to home</Link>
        </div>
      </aside>
      <div className="desk-workspace">
        <header className="desk-topbar">
          <div className="desk-content workflow-toolbar">
            <span className="demo-indicator eyebrow">Demonstration data</span>
            <label className="role-control">Demo role
              <select value={role} onChange={event => { setRole(event.target.value as Role); setError(""); setNotice(""); }} disabled={busy}>
                <option value="coordinator">Coordinator</option><option value="donor">Donor</option><option value="volunteer">Volunteer</option>
              </select>
            </label>
            {role === "volunteer" && <label className="role-control">Acting as
              <select value={actor} onChange={event => setActor(event.target.value)} disabled={busy}>
                {state?.volunteers.map(person => <option value={person.id} key={person.id}>{person.name}</option>)}
              </select>
            </label>}
          </div>
        </header>
        <main className="desk-content desk-main workflow-main" id="desk-main">
          <div className="demo-note">
            <p>Sample rescues for practice. Demo clock <strong>{state ? time(state.now) : "…"}</strong> · paused between steps.</p>
            {role === "coordinator" && <div className="demo-tools">
              <button className="text-button" onClick={() => act("advance")} disabled={busy || !state}>Advance 5 min</button>
              <button className="text-button" onClick={() => setConfirmReset(true)} disabled={busy || !state}><RotateCcw size={13} aria-hidden="true" /> Reset demo</button>
            </div>}
          </div>
          {confirmReset && role === "coordinator" && <div className="feedback">
            <p>Reset all demonstration listings and event history to the 40-meal cafeteria scenario?</p>
            <div className="action-row"><button className="button button-secondary" disabled={busy} onClick={() => setConfirmReset(false)}>Keep shift</button><button className="button button-primary" disabled={busy} onClick={() => act("reset")}>Reset sample shift</button></div>
          </div>}
          {error && <p className="feedback error" role="alert">{error}</p>}
          <p className="save-message" role="status" aria-live="polite">{busy ? "Saving…" : notice}</p>
          {state && <section className="judge-guide" aria-labelledby="guide-title">
            <div className="guide-heading"><p className="eyebrow">Your guided demo</p><span className="eyebrow">{guide ? (guide.number === 9 ? "Story complete" : "Step " + guide.number + " of 8") : "Choose a story"}</span></div>
            <h2 className="display-heading" id="guide-title">{guide?.title || "Follow a meal rescue"}</h2>
            <p>{guide?.instruction || "Start with a cafeteria’s 40 surplus meals. The guide switches demo roles for you while you perform the real workflow actions."}</p>
            <div className="action-row">
              {guide && <button className="button button-primary" onClick={showNextAction} disabled={busy}>Show next action <ArrowRight size={17} aria-hidden="true" /></button>}
              <button className="button button-secondary" disabled={busy} onClick={() => act("start", { role: "coordinator", scenario: "recovery" })}>{guide ? "Replay recovery story" : "Start recovery story"}</button>
              <button className="button button-secondary" disabled={busy} onClick={() => act("start", { role: "coordinator", scenario: "no-backup" })}>Replay no-backup story</button>
            </div>
            <p className="guide-footnote">Private sample session · Progress saved automatically</p>
          </section>}
          {!state ? <p>Loading demonstration shift…</p> : <>
            <section className="desk-intro" id="today">
              <div><p className="eyebrow desk-date">The {role}’s desk</p>
                <h1 className="display-heading">{role === "donor" ? "Food worth sharing" : role === "volunteer" ? "Your next handoff" : "Today’s rescues"}</h1>
                <p className="desk-subtitle">{role === "coordinator" ? "Keep the next handoff moving." : role === "donor" ? "List surplus meals and follow their journey." : "Accept a pickup, then see it through."}</p>
              </div>
              <dl className="desk-totals"><div><dt className="eyebrow">Listed</dt><dd>{String(state.rescues.length).padStart(2, "0")}</dd></div><div><dt className="eyebrow">Delivered</dt><dd>{String(state.rescues.filter(item => item.phase === "delivered").length).padStart(2, "0")}</dd></div><div data-alert="true"><dt className="eyebrow">At risk</dt><dd>{String(state.rescues.filter(item => ["At risk", "Needs attention"].includes(rescueStatus(state, item))).length).padStart(2, "0")}</dd></div></dl>
            </section>

            {role === "donor" && <section className="listing-form-section" aria-labelledby="create-title">
              <p className="eyebrow">A new rescue</p><h2 className="display-heading" id="create-title" tabIndex={-1}>List surplus food</h2>
              <form onSubmit={createListing} className="workflow-form">
                <label>Quantity (meals)<input name="quantity" type="number" min="1" max="1000" step="1" defaultValue="40" required /></label>
                <label>Pickup location<input name="location" defaultValue="Maple Cafeteria" maxLength={1000} required /></label>
                <label>Pickup deadline<input name="deadline" type="datetime-local" defaultValue={defaultDeadline} key={defaultDeadline} required /></label>
                <label>Recipient or destination<input name="destination" defaultValue="Oak Street Pantry" maxLength={1000} required /></label>
                <label className="full-field">Handling notes<textarea name="notes" defaultValue="Keep meals upright in insulated carriers. Use the east service entrance." maxLength={1000} required /></label>
                <button className="button button-primary" disabled={busy}>Create food listing <ArrowRight size={17} aria-hidden="true" /></button>
              </form>
            </section>}

            {selectedRescue && <>
            <div className="dispatch-grid workflow-dispatch">
              <section className="priority" aria-labelledby="rescue-title">
                <header key={status} className="priority-banner" data-status={status} data-covered={!urgent} role="status" aria-live="polite"><p className="eyebrow">{status}</p><span className="eyebrow">Sample rescue</span></header>
                <div className="priority-body">
                  {status === "Back on track" && <div className="recovery-confirmation"><strong>Pickup covered again.</strong><span>{assignee?.name} accepted. Next, the volunteer confirms pickup.</span></div>}
                  <div className="priority-heading"><div><h2 id="rescue-title" tabIndex={-1} className="display-heading">{selectedRescue.location}</h2><p className="priority-cancellation">{assignee ? assignee.name + (selectedRescue.phase === "offered" ? " has been suggested. Acceptance pending." : " · Assigned volunteer") : "Waiting for a volunteer."}</p></div>
                    <div className="deadline" data-covered={!urgent}><span><Clock3 size={16} aria-hidden="true" /><strong>{minutesLeft(state, selectedRescue)} min</strong></span><span className="eyebrow">Until deadline</span></div>
                  </div>
                  <dl className="priority-facts">
                    <div><dt className="eyebrow"><Clock3 size={15} aria-hidden="true" /> Pickup deadline</dt><dd>{time(selectedRescue.deadline)}</dd></div>
                    <div><dt className="eyebrow"><Package size={15} aria-hidden="true" /> Food ready</dt><dd>{selectedRescue.quantity} surplus meals</dd></div>
                    <div><dt className="eyebrow"><MapPin size={15} aria-hidden="true" /> Recipient / destination</dt><dd>{selectedRescue.destination}</dd></div>
                  </dl>
                  <p className="handling-notes"><strong>Handling notes</strong>{selectedRescue.notes}</p>
                  {role === "coordinator" && selectedRescue.phase === "offered" && <p className="offer-hint">Next step · Switch to volunteer {assignee?.name} to accept this offer.</p>}
                  {status === "Needs attention" && <div className="attention-block">
                    <h3>Pickup window needs attention</h3><p>{minutesLeft(state, selectedRescue) === 0 ? "The pickup deadline has passed." : "No eligible backup can reach this pickup before the deadline."} Contact the cafeteria to agree a later window.</p>
                    {role === "coordinator" ? <button className="button button-secondary" disabled={busy} onClick={() => setResolve(true)}>Resolve pickup window</button> : <p>The coordinator can record a donor-approved extension.</p>}
                  </div>}
                  {role === "coordinator" && resolve && !["picked-up", "delivered"].includes(selectedRescue.phase) && <form className="extension-form" key={selectedRescue.id} onSubmit={async event => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    if (await act("extend", { deadline: new Date(String(data.get("extension"))).toISOString(), confirmed: true })) setResolve(false);
                  }}>
                    <label>Agreed pickup deadline<input name="extension" type="datetime-local" defaultValue={localInput(new Date(Date.parse(selectedRescue.deadline) + 30 * 60000).toISOString())} required /></label>
                    <label className="checkbox-label"><input type="checkbox" required /> The donor agreed to this extension.</label>
                    <div className="action-row"><button className="button button-primary" disabled={busy}>Save agreed deadline</button><button className="button button-secondary" type="button" disabled={busy} onClick={() => act("contact")}>Log donor follow-up</button></div>
                  </form>}
                  {role === "coordinator" && waiting && <div className="assignment-area" id="assignment-area" tabIndex={-1}>
                    <h3>{selectedRescue.canceledBy.length ? "Find a replacement" : "Assign a volunteer"}</h3>
                    <p>Choose a backup who can arrive in time.</p><details className="matching-details"><summary>How suggestions are ranked</summary><p>Earliest arrival first, then spare meal capacity. Offers last five demo minutes, up to the pickup deadline. Use Advance 5 min to try expiry.</p></details>
                    <fieldset className="volunteer-options"><legend className="sr-only">Suggested volunteer</legend>
                      {[...state.volunteers].sort((a, b) => a.minutes - b.minutes || b.capacity - a.capacity).map(person => {
                        const reason = eligibility(state, selectedRescue, person);
                        return <label className="volunteer-option" key={person.id}>
                          <input type="radio" name="backup" value={person.id} checked={candidate === person.id && !reason} onChange={() => setCandidate(person.id)} disabled={Boolean(reason) || busy} />
                          <span><strong>{person.name}</strong><span>{person.minutes} min away · Up to {person.capacity} meals</span><span className={reason ? "eligibility-reason" : ""}>{reason || rankedBackups(state, selectedRescue).find(item => item.id === person.id)?.reason}</span></span>
                        </label>;
                      })}
                    </fieldset>
                    <button className="button button-primary" disabled={busy || Boolean(candidateReason)} onClick={() => act("offer", { volunteerId: candidate })}>{selectedRescue.canceledBy.length ? "Suggest replacement" : "Assign volunteer"}<ArrowRight size={17} aria-hidden="true" /></button>
                  </div>}
                  {role === "volunteer" && <div className="volunteer-actions" id="volunteer-actions" tabIndex={-1}>
                    {isMine && selectedRescue.phase === "offered" && <button className="button button-secondary" disabled={busy} onClick={() => act("decline", { volunteerId: actor })}>Decline offer</button>}
                    {!isMine ? <p>No offer for you on this rescue. Switch volunteer or ask the coordinator to assign you.</p> : <>
                      {selectedRescue.phase === "offered" && <button className="button button-primary" disabled={busy || Boolean(eligibility(state, selectedRescue, state.volunteers.find(person => person.id === actor)!))} onClick={() => act("accept", { volunteerId: actor })}>Accept pickup</button>}
                      {selectedRescue.phase === "accepted" && <button className="button button-primary" disabled={busy || minutesLeft(state, selectedRescue) === 0} onClick={() => act("pickup", { volunteerId: actor })}>Confirm pickup</button>}
                      {selectedRescue.phase === "picked-up" && <button className="button button-primary" disabled={busy} onClick={() => act("deliver", { volunteerId: actor })}>Confirm delivery</button>}
                      {["offered", "accepted"].includes(selectedRescue.phase) && <form className="cancel-form" onSubmit={event => {
                        event.preventDefault(); const data = new FormData(event.currentTarget); void act("cancel", { volunteerId: actor, reason: data.get("reason") });
                      }}><label>Cancellation reason<input name="reason" defaultValue={state.tour ? "Bike tire punctured on campus." : ""} placeholder="Tell the coordinator what changed" maxLength={1000} required /></label><button className="button button-secondary" disabled={busy}>Cancel pickup</button></form>}
                    </>}
                  </div>}
                  {selectedRescue.phase === "delivered" && <p className="delivery-note">Delivery confirmed. {selectedRescue.quantity} meals reached {selectedRescue.destination}.</p>}
                </div>
              </section>

              <aside className="on-call" id="listings">
                <p className="on-call-label eyebrow"><CalendarDays size={16} aria-hidden="true" /> Demonstration listings</p>
                <h2 className="display-heading">Rescue queue</h2>
                <ul className="rescue-queue">{state.rescues.map(item => <li key={item.id}><button className="queue-button" aria-pressed={item.id === selectedRescue.id} onClick={() => { setSelected(item.id); setResolve(false); setNotice(""); }}><strong>{item.location}</strong><span>{item.quantity} meals · By {time(item.deadline)}</span><Status tone={["At risk", "Needs attention"].includes(rescueStatus(state, item)) ? "urgent" : "neutral"}>{rescueStatus(state, item)}</Status></button></li>)}</ul>
                <h3 className="roster-heading"><UsersRound size={16} aria-hidden="true" /> Shift availability</h3>
                {state.volunteers.map(person => <div className="roster-person" key={person.id}><strong>{person.name}</strong><span>{person.minutes} min travel · {person.capacity} meals</span>
                  {role === "coordinator" ? <label className="checkbox-label"><input type="checkbox" checked={person.available} disabled={busy} onChange={event => act("availability", { volunteerId: person.id, available: event.target.checked })} /> Available for backup</label> : <span>{person.available ? "On shift" : "Unavailable"}</span>}
                </div>)}
              </aside>
            </div>
            </>}
            <section className="impact-dashboard" id="impact" tabIndex={-1} aria-labelledby="impact-title">
              <p className="eyebrow">Verified demo results · Simulation only</p>
              <h2 className="display-heading" id="impact-title">Completed handoffs</h2>
              <p>Only rescues with recorded pickup and delivery confirmations count. Listings and suggested backups contribute zero delivered meals.</p>
              <dl className="impact-totals">
                <div><dt>Simulated meals delivered</dt><dd>{impact.meals}</dd></div>
                <div><dt>Confirmed demo deliveries</dt><dd>{impact.deliveries}</dd></div>
                <div><dt>Completed demo recoveries</dt><dd>{impact.recoveries}</dd></div>
              </dl>
            </section>
            {selectedRescue && <>
            <section className="event-history" id="history" aria-labelledby="history-title">
              <p className="eyebrow">The handoff record</p><h2 className="display-heading" id="history-title">What happened</h2>
              <p className="history-caption">Events for {selectedRescue.location}. Times follow the paused demo clock. Actual save timestamps appear in each event’s details.</p>
              <details className="history-disclosure"><summary>View event history · {selectedRescue.events.length} events</summary><ol>{selectedRescue.events.slice().reverse().map(item => <li key={item.id}><time dateTime={item.at}>{time(item.at)}</time><div><p>{item.text}</p><details><summary>{item.actor} · Timestamp details</summary><p>Demo time {new Date(item.at).toLocaleString()}<br />Saved {new Date(item.recordedAt).toLocaleString()}</p></details></div></li>)}</ol></details>
            </section>
            </>}
          </>}
        </main>
      </div>
    </div>
  );
}





