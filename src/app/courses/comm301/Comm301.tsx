import { useState, useEffect, useLayoutEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchCourseById, fetchAssignmentsByCourse } from '../../../services/portfolioService';
import speeches from './speeches.json';
import inventory from './inventory.json';
import survey from './survey.json';
import scanData from './scans.json';
import { wordCount, estimatedSeconds, formatDuration, surveyBreakdown, moveCue, sourceAsset } from './speechTools.mjs';
import './comm301.css';
const originals = import.meta.glob('./originals/*', {
  eager: true,
  query: '?url',
  import: 'default'
}) as Record<string, string>;
const scans = import.meta.glob('./scans/*', {
  eager: true,
  query: '?url',
  import: 'default'
}) as Record<string, string>;
const route = (id: string) => `/course/comm301/assignment/${id}`;
const file = (name: string) => {
  const asset = sourceAsset(inventory.find(x => x.path === name));
  return asset ? originals[`./originals/${asset}`] : undefined;
};
type Work = typeof speeches[number];
function CueReader({
  work
}: {
  work: Work;
}) {
  const [mode, M] = useState('writing'),
    [section, S] = useState(0),
    [cue, C] = useState(0),
    [wpm, W] = useState(140);
  const selected = work.studentSections[section],
    pace = ['interpretation', 'farewell'].includes(work.id);
  return <section className="s301-reader"><div className="s301-readerhead"><p className="s301-label">The writing desk</p><div className="s301-actions"><button aria-pressed={mode === 'writing'} onClick={() => M('writing')}>My original wording</button><button aria-pressed={mode === 'cues'} onClick={() => M('cues')}>New cue-card view</button></div></div>{mode === 'writing' ? <><p className="s301-label">Verbatim student extract · original wording retained</p>{work.studentSections.length > 1 && <label>Choose an extract<select aria-label="Speech extract" value={section} onChange={e => S(+e.target.value)}>{work.studentSections.map((s, i) => <option key={s.label} value={i}>{s.label}</option>)}</select></label>}<h2>{selected.label}</h2><div className="s301-prose">{selected.text.split(/\n\n/).map((p, i) => <p key={i}>{p}</p>)}</div><p className="s301-citation">Source: {selected.source} · {selected.location}</p>{pace && <details className="s301-pace"><summary>Try a reading-pace estimate</summary><p>This counts the selected student writing only. It is not measured delivery time and includes no audio recording, laughter or pause model.</p><label>Illustrative pace: {wpm} words per minute<input aria-label="Reading pace" type="range" min="100" max="180" step="5" value={wpm} onChange={e => W(+e.target.value)} /></label><p role="status"><b>{wordCount(selected.text)} written words</b> · about <b>{formatDuration(estimatedSeconds(selected.text, wpm))}</b> at this pace.</p></details>}</> : <><p className="s301-label">New portfolio framing · not a submitted slide or outline</p><div className="s301-cue"><span>{String(cue + 1).padStart(2, '0')}</span><h2>{work.cues[cue].label}</h2><p>{work.cues[cue].text}</p></div><div className="s301-actions"><button disabled={cue === 0} onClick={() => C(i => moveCue(i, -1, work.cues.length))}>Previous cue</button><button disabled={cue === work.cues.length - 1} onClick={() => C(i => moveCue(i, 1, work.cues.length))}>Next cue</button><span role="status">Cue {cue + 1} of {work.cues.length}</span></div></>}</section>;
}
function Audience({
  work
}: {
  work: Work;
}) {
  const [known, K] = useState(false);
  return <section className="s301-audience"><p className="s301-label">New communication exercise</p><h2>Picture the listener.</h2><p>The same topic can need a different opening. These suggestions explain audience adaptation; they are not recorded audience research or submitted revisions.</p><div className="s301-actions"><button aria-pressed={!known} onClick={() => K(false)}>New to the topic</button><button aria-pressed={known} onClick={() => K(true)}>Already familiar</button></div><aside role="status"><h3>{known ? 'Start with a tension.' : 'Start with shared ground.'}</h3><p>{work.id === 'informative' ? known ? 'Acknowledge familiar terms, then distinguish the historical account, limitations and the speaker’s prediction. Give listeners a reason to keep listening.' : 'Use a recognizable question, explain one key term and preview the three destinations. Avoid assuming the audience shares your technical background.' : known ? 'Ask what listeners already do to learn about an audience, then compare which method fits the situation. Support the comparison before claiming a method is best.' : 'Begin with an experience the class shares, explain audience analysis briefly and show how one focused question could change an example.'}</p></aside></section>;
}
function Poll() {
  const [choice, C] = useState(0);
  const result = surveyBreakdown(survey.responses),
    active = result.rows[choice];
  return <section className="s301-poll"><div><p className="s301-label">Student-reported classroom poll</p><h2>A small survey.<br />A useful limit.</h2><p>{survey.question}</p><p className="s301-citation">{survey.source} · {survey.location}. Totals also match the deck’s embedded chart.</p></div><div><div className="s301-pollchoices">{result.rows.map((r, i) => <button key={r.label} aria-pressed={choice === i} onClick={() => C(i)}><span>{r.label}</span><span className="s301-track"><i style={{
              width: `${r.percent}%`,
              background: r.color
            }} /></span><b>{r.count}/{result.total}</b></button>)}</div><p role="status">{active.label}: {active.count} of {result.total} responses ({active.percent.toFixed(0)}%).</p><aside className="s301-note"><b>What the evidence can support</b><p>{survey.scope} Selecting a category only highlights the existing count; this page does not collect votes.</p></aside></div></section>;
}
function Evidence({
  names
}: {
  names: string[];
}) {
  const pages = scanData.filter(x => names.includes(x.name)),
    [page, P] = useState(0);
  if (!pages.length) return null;
  const p = pages[page];
  return <details className="s301-evidence"><summary>Look at an original student page</summary>{pages.length > 1 && <label>Original page<select aria-label="Original student page" value={page} onChange={e => P(+e.target.value)}>{pages.map((s, i) => <option key={s.asset} value={i}>{s.name} · PDF page {s.page}</option>)}</select></label>}<a href={scans[`./scans/${p.asset}`]} target="_blank" rel="noreferrer"><img src={scans[`./scans/${p.asset}`]} alt={`${p.name}, PDF page ${p.page}; unchanged student source content`} loading="lazy" /></a><p>{p.name} · PDF page {p.page}. Select the image for a larger copy.</p></details>;
}
function Sources({
  names
}: {
  names: string[];
}) {
  return <details className="s301-sources"><summary>Source trail · {names.length} records</summary><p>Downloads appear only for standalone student files. A mixed file’s selected student extract can be presented while its complete original stays inventory-only.</p><ul>{names.map(name => {
        const item = inventory.find(x => x.path === name)!;
        const url = file(name);
        return <li key={name}><span>{item.public ? 'Unchanged student original' : 'Inventory only'}</span>{url ? <a href={url} download={name.split('/').pop()}>{name}</a> : <b>{name}</b>}<p>{item.summary}</p>{!item.public && <small>{item.reason}</small>}</li>;
      })}</ul></details>;
}
function WorkPage({
  work
}: {
  work: Work;
}) {
  const [step, S] = useState(1),
    index = speeches.findIndex(s => s.id === work.id);
  return <><header className="s301-workhead"><Link to="/course/comm301">← The Speaker’s Studio</Link><p className="s301-label">{work.tag}</p><h1>{work.title}</h1><p>{work.dek}</p></header><CueReader work={work} />{work.model === 'survey' && <Poll />}{work.model === 'audience' && <Audience work={work} />}<div className="s301-spread"><section><p className="s301-label">The communication question</p><h2>{work.question}</h2><p className="s301-sourceNote">{work.sourceNote}</p><Evidence names={work.sources} /><Sources names={work.sources} /></section><section className="s301-analysis"><p className="s301-label">New portfolio commentary · not instructor grading</p><h2>Notice the choices.</h2><ol>{work.analysis.slice(0, step).map((s, i) => <li key={s}><span>{i + 1}</span><p>{s}</p></li>)}</ol><div className="s301-actions"><button disabled={step === 1} onClick={() => S(i => i - 1)}>Previous note</button><button disabled={step === work.analysis.length} onClick={() => S(i => i + 1)}>Next note</button><button onClick={() => S(work.analysis.length)}>Show all notes</button></div><p role="status">Note {step} of {work.analysis.length}</p></section></div><nav className="s301-next" aria-label="Speech collection navigation">{index > 0 && <Link to={route(speeches[index - 1].id)}>← {speeches[index - 1].genre}</Link>}{index < speeches.length - 1 && <Link to={route(speeches[index + 1].id)}>{speeches[index + 1].genre} →</Link>}</nav></>;
}
function Archive() {
  const [q, Q] = useState(''),
    [status, S] = useState('all');
  const records = inventory.filter(x => (status === 'all' || x.status === status) && [x.path, x.kind, x.summary].join(' ').toLowerCase().includes(q.toLowerCase()));
  return <section className="s301-archive" id="sources"><p className="s301-label">Every source, with its role</p><h2>The archive behind the voice.</h2><div className="s301-filters"><label>Find a record<input type="search" aria-label="Find a communication source" value={q} onChange={e => Q(e.target.value)} placeholder="Speech, draft, outline or format" /></label><label>Publication status<select aria-label="Publication status" value={status} onChange={e => S(e.target.value)}><option value="all">All records</option><option value="public-original">Public student originals</option><option value="inventory-only">Inventory-only records</option></select></label></div><p role="status">{records.length} matching records · 33 inventoried · 6 public originals · 27 inventory-only</p>{records.map(x => <details key={x.id}><summary><span>{x.public ? 'Student original' : 'Inventory only'}</span><b>{x.path}</b></summary><p>{x.summary}</p><p>{x.reason}</p><p className="s301-citation">{x.kind}{x.pages ? ` · ${x.pages} PDF pages` : ''}{x.slides ? ` · ${x.slides} slides` : ''} · {(x.bytes / 1024).toFixed(1)} KB</p>{file(x.path) && <a href={file(x.path)} download={x.path.split('/').pop()}>Download unchanged student original</a>}</details>)}</section>;
}
function Home() {
  return <><header className="s301-hero"><div><p className="s301-label">American River College · Summer 2022 · COMM 301</p><h1>A voice<br /><em>takes shape.</em></h1><p className="s301-lead">Questions become openings.<br />Ideas become a path.<br />A room becomes an audience.</p><a className="s301-primary" href="#collection">Open the speech collection ↗</a><p className="s301-subtitle">Introduction to Public Speaking · The Speaker’s Studio</p></div><div className="s301-herocards" aria-label="Three rhetorical choices: connect, give a route and leave a thought"><div><small>01 · Connect</small><p>Begin with<br />the listener.</p><span>A question, a memory, a shared experience.</span></div><div><small>02 · Give a route</small><p>Make the<br />idea followable.</p><span>A preview, a signpost, a reason.</span></div><div><small>03 · Leave a thought</small><p>Let the ending<br />echo the opening.</p><span>A callback, a next step, a thank-you.</span></div></div></header><div className="s301-facts"><span><b>4</b> speech forms</span><span><b>1</b> unfinished proposal</span><span><b>33</b> source records</span><span><b>15</b> reported poll responses</span></div><section id="collection"><div className="s301-sectionhead"><div><p className="s301-label">Written work, brought into focus</p><h2>Different purposes.<br />A developing voice.</h2></div><p>Read original student writing, switch to newly framed cue cards and explore the choices behind each message. These are written artifacts; no performance recording or grade is invented.</p></div><div className="s301-workgrid">{speeches.map((s, i) => <Link className={`s301-workcard w${i}`} key={s.id} to={route(s.id)}><small>{s.tag}</small><span className="s301-purpose" aria-hidden="true">{['?', '→', '“ ”', '↩', '…'][i]}</span><h3>{s.title}</h3><p>{s.dek}</p><span className="s301-open">{s.genre} · explore the writing ↗</span></Link>)}</div></section><section className="s301-story"><p className="s301-label">The story is in the choices</p><h2>From “what do I say?”<br />to “what can they follow?”</h2><div><p><b>Ask before explaining.</b><span>The informative speech begins by testing familiarity.</span></p><p><b>Own the connection.</b><span>The interpretation begins with a personal school-change memory.</span></p><p><b>Bring the opening back.</b><span>The farewell returns to its general-education joke.</span></p></div></section><Archive /><details className="s301-editorial"><summary>About the source boundaries and this edition</summary><p>The course is presented as COMM 301, Introduction to Public Speaking, American River College, Summer 2022, following your course identification and the supplied database row. The upload’s inner folder says COMM 300. That folder discrepancy is recorded rather than used to silently rename the course. No instructor name or syllabus is supplied.</p><p>All 33 uploaded files have an inventory record and byte hash. Six standalone student originals are available unchanged. Twenty-seven complete files are inventory-only: private critiques, instructor/reference material, unapproved image assets, mixed outlines and presentation artifacts, and interpretation files containing a published reading. Those files have no public download or preview.</p><p>Selected student-only paragraphs from mixed documents are labeled with their source and location. The Trevor Noah reading, instructor sample speech and named peer records are excluded. New cue cards, adaptation suggestions and commentary are clearly separate from submitted writing. The pace estimate counts written words and does not measure delivery. The poll is a reported 15-person class sample, not a new survey or a causal finding.</p><p>Cryptocurrency claims and predictions belong to a historical 2022 speech. The showcase studies organization, audience adaptation and source wording; it does not supply updated prices or certify every historical factual claim. The audience-analysis proposal is unfinished and distinct from the phone-use argument. Draft names alone do not establish submission order.</p></details></>;
}
export function Comm301() {
  const {
      assignmentSlug
    } = useParams(),
    [retry, R] = useState(0),
    [state, S] = useState({
      loading: true,
      error: '',
      visible: false
    });
  const work = speeches.find(s => s.id === assignmentSlug);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [assignmentSlug]);
  useEffect(() => {
    let active = true;
    S({
      loading: true,
      error: '',
      visible: false
    });
    (async () => {
      try {
        const [c, a] = await Promise.all([fetchCourseById('comm301'), fetchAssignmentsByCourse('comm301')]);
        if (c.error) throw c.error;
        if (a.error) throw a.error;
        if (!c.data?.is_visible) throw Error('Course unavailable.');
        if (active) S({
          loading: false,
          error: '',
          visible: (a.data ?? []).some(x => x.id === '0b0e1c38-60b6-4a6c-8b55-944f28633ccc' && x.is_visible)
        });
      } catch (e) {
        if (active) S({
          loading: false,
          error: (e as Error).message || 'Could not open the speaker’s studio.',
          visible: false
        });
      }
    })();
    return () => {
      active = false;
    };
  }, [retry]);
  useEffect(() => {
    const old = document.title;
    document.title = `${work?.genre ?? 'The Speaker’s Studio'} | COMM 301`;
    return () => {
      document.title = old;
    };
  }, [work]);
  return <article className="s301"><nav className="s301-breadcrumb"><Link to="/subject/communication">Communication</Link><span>COMM 301 · The Speaker’s Studio</span></nav>{state.loading ? <p role="status">Opening the speaker’s studio…</p> : state.error ? <section role="alert"><h1>Studio unavailable</h1><p>{state.error}</p><button onClick={() => R(i => i + 1)}>Try again</button></section> : !state.visible ? <h1>Showcase unavailable</h1> : work ? <WorkPage key={work.id} work={work} /> : assignmentSlug && assignmentSlug !== 'explore' ? <><h1>Page not found</h1><Link to="/course/comm301">Return to the speech collection</Link></> : <Home />}</article>;
}
