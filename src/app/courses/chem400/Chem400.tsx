import { useState, useEffect, useLayoutEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchCourseById, fetchAssignmentsByCourse } from '../../../services/portfolioService';
import chapters from './chapters.json';
import inventory from './inventory.json';
import scanData from './scans.json';
import datasetsData from './datasets.json';
import booksData from './workbooks.json';
import { photon, calibration, freezing, hess, gasLedger, stats, backTitration, thickness, cone } from './chemMath.mjs';
import './chem400.css';
type Curve = {
  label: string;
  source: string;
  color: string;
  points: number[][];
  part?: string;
  visiblePeak?: number[];
};
type Dataset = {
  title: string;
  xlabel: string;
  ylabel: string;
  note: string;
  curves: Curve[];
  derivative?: number[][];
  peak?: number[];
  fit1?: {
    coefficients: number[];
    r2: number;
  };
  fit2?: {
    coefficients: number[];
    r2: number;
  };
};
type Cell = {
  cell: string;
  source: string | number;
  cached: string | number | null;
};
const data = datasetsData as Record<string, Dataset>,
  books = booksData as Record<string, {
    name: string;
    rows: Cell[][];
  }[]>;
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
const file = (name: string) => originals[`./originals/${inventory.find(x => x.path === name)?.asset}`];
const route = (id: string) => `/course/chem400/assignment/${id}`;
const n = (x: number, d = 4) => Math.abs(x) >= 1e6 || Math.abs(x) > 0 && Math.abs(x) < .0001 ? x.toExponential(4) : Number(x.toFixed(d)).toString();
function Readout({
  label,
  value
}: {
  label: string;
  value: string;
}) {
  return <div className="c400-readout"><small>{label}</small><strong>{value}</strong></div>;
}
function Plot({
  ds,
  curves = ds.curves,
  range,
  fit,
  marker
}: {
  ds: Dataset;
  curves?: Curve[];
  range?: number[];
  fit?: number[];
  marker?: number;
}) {
  const [chosen, C] = useState(0),
    [index, I] = useState(0),
    [all, A] = useState(true);
  const prep = curves.map(c => ({
    ...c,
    points: range ? c.points.filter(p => p[0] >= range[0] && p[0] <= range[1]) : c.points
  }));
  const selected = prep[chosen],
    ps = selected.points;
  const shown = all ? prep : [selected],
    flat = shown.flatMap(c => c.points);
  const xmin = range?.[0] ?? Math.min(...flat.map(p => p[0])),
    xmax = range?.[1] ?? Math.max(...flat.map(p => p[0]));
  const ymin = Math.min(0, ...flat.map(p => p[1])),
    ymax = Math.max(...flat.map(p => p[1])) * 1.06;
  const dx = xmax - xmin || 1,
    dy = ymax - ymin || 1,
    x = (v: number) => 80 + (v - xmin) / dx * 470,
    y = (v: number) => 285 - (v - ymin) / dy * 220;
  const point = ps[Math.min(index, ps.length - 1)];
  const curve = fit ? Array.from({
    length: 150
  }, (_, i) => {
    const xx = xmin + i * dx / 149,
      yy = fit.reduce((v, c) => v * xx + c, 0);
    return `${x(xx)},${y(yy)}`;
  }) : null;
  return <div className="c400-chart"><h3>{ds.title}</h3>{curves.length > 1 && <div className="c400-chartcontrols"><label>Inspect series<select aria-label="Inspect series" value={chosen} onChange={e => {
          C(+e.target.value);
          I(0);
        }}>{curves.map((c, i) => <option key={c.label} value={i}>{c.label}</option>)}</select></label><button aria-pressed={all} onClick={() => A(v => !v)}>{all ? 'Show selected only' : 'Compare series'}</button></div>}<svg viewBox="0 0 620 360" role="img" aria-label={`${ds.title}; ${ds.xlabel} versus ${ds.ylabel}; ${shown.length} series`}><line x1="80" x2="550" y1="285" y2="285" stroke="currentColor" /><line x1="80" x2="80" y1="65" y2="285" stroke="currentColor" />{[0, .5, 1].map(t => <g key={t}><line x1="80" x2="550" y1={285 - t * 220} y2={285 - t * 220} stroke="#cdd9d0" strokeDasharray="3 5" /><text x={80 + t * 470} y="309" textAnchor="middle">{n(xmin + t * dx, 2)}</text><text x="70" y={290 - t * 220} textAnchor="end">{n(ymin + t * dy, 2)}</text></g>)}<text x="18" y="30">{ds.ylabel}</text>{shown.map(c => <polyline key={c.label} points={c.points.map(p => `${x(p[0])},${y(p[1])}`).join(' ')} fill="none" stroke={c.color} strokeWidth="2" opacity={c.label === selected.label ? 1 : .5} />)}{curve && <polyline points={curve.join(' ')} fill="none" stroke="#c17831" strokeDasharray="6 4" strokeWidth="2" />}{marker !== undefined && <><line x1={x(marker)} x2={x(marker)} y1="62" y2="285" stroke="#5744a1" strokeDasharray="4 5" /><text x={x(marker) + 7} y="53">{n(marker, 3)} mL</text></>}<circle cx={x(point[0])} cy={y(point[1])} r="6" fill={selected.color} stroke="white" strokeWidth="2" /><text x="310" y="345" textAnchor="middle">{ds.xlabel}</text></svg><div className="c400-legend">{shown.map(c => <span key={c.label}><i style={{
          background: c.color
        }} />{c.label}</span>)}{fit && <span><i style={{
          background: '#c17831'
        }} />Recomputed fit</span>}</div><label>Inspect a recorded point<input aria-label="Recorded point" type="range" min="0" max={ps.length - 1} value={Math.min(index, ps.length - 1)} onChange={e => I(+e.target.value)} /></label><div className="c400-actions"><button onClick={() => {
        const max = Math.max(...ps.map(q => q[1]));
        I(ps.findIndex(p => p[1] === max));
      }}>Inspect maximum</button></div><p role="status">{selected.label} · point {Math.min(index, ps.length - 1) + 1}/{ps.length} · x = {n(point[0], 3)} · y = {n(point[1], 4)}</p><p className="c400-chartnote">{ds.note}</p><a href={file(selected.source)} download={selected.source}>Download this series’ original source</a></div>;
}
function DataExplorer({
  type
}: {
  type: string;
}) {
  const [part, P] = useState('A'),
    [view, V] = useState('pH'),
    [fit, F] = useState('quadratic'),
    [absorbance, A] = useState(.458);
  if (!['spectra', 'cooling', 'titration', 'hydrogen'].includes(type)) return null;
  const ds = data[type],
    fr = freezing();
  return <section className="c400-instrument"><p className="c400-kicker">The data workbench · supplied values, new views</p>{type === 'spectra' ? <><h2>Choose a dye. Read its actual spectrum.</h2><Plot ds={ds} range={[400, 750]} /><div className="c400-table"><table><caption>Summary wavelength versus raw-export maximum within 400–750 nm (first wavelength when tied)</caption><thead><tr><th>Export label</th><th>Summary / nm</th><th>Raw peak / nm</th><th>Peak A</th></tr></thead><tbody>{ds.curves.map((c, i) => <tr key={c.label}><th>{c.label}</th><td>{[450, 525, 625, 575, 400][i]}</td><td>{n(c.visiblePeak![0], 3)}</td><td>{n(c.visiblePeak![1], 3)}</td></tr>)}</tbody></table></div><details className="c400-notes"><summary>Explore the unknown-sample calculation</summary><p>Reported calibration: A = 0.9897c + 0.019. Source unknown D has A = 0.458. The x-axis is labeled mol/L, but the preparation evidence does not establish those units conclusively.</p><label>Illustrative absorbance: {n(absorbance, 3)}<input aria-label="Calibration absorbance" type="range" min=".1" max="1.1" step=".001" value={absorbance} onChange={e => A(+e.target.value)} /></label><p className="c400-equation">c = ({n(absorbance, 3)} − 0.019) / 0.9897 = {n(calibration(absorbance), 5)}</p><p>Result is in calibration x-axis units. Slider values are illustrative; the default 0.458 is the source observation. R² does not validate the units or rule out systematic error.</p></details></> : type === 'cooling' ? <><h2>Watch the traces separate.</h2><label>Sample group<select aria-label="Cooling sample group" value={part} onChange={e => P(e.target.value)}><option value="A">A · pure lauric acid</option><option value="B">B · benzoic acid + lauric acid</option><option value="C">C · unknown C8 + lauric acid</option></select></label><Plot key={part} ds={ds} curves={ds.curves.filter(c => c.part === part)} /><div className="c400-readouts"><Readout label="Checked calibration Kf" value={`${n(fr.Kf, 4)} °C·kg/mol`} /><Readout label="Checked unknown molality" value={`${n(fr.unknownMolality, 4)} mol/kg`} /><Readout label="Checked unknown molar mass" value={`${n(fr.molarMass, 2)} g/mol`} /></div><p>The reported 149 g/mol molar mass is consistent with the supplied calibration. The reported 0.612 mol/kg intermediate is not; the checked value is about 1.633 mol/kg. No new freezing plateau is fitted here.</p></> : type === 'titration' ? <><h2>See the jump. Then see its slope.</h2><div className="c400-actions"><button aria-pressed={view === 'pH'} onClick={() => V('pH')}>Measured pH</button><button aria-pressed={view === 'derivative'} onClick={() => V('derivative')}>First derivative</button></div><Plot key={view} ds={view === 'pH' ? ds : {
        ...ds,
        title: 'Adjacent-point first derivative',
        ylabel: 'ΔpH / ΔV (mL⁻¹)',
        curves: [{
          label: 'Recomputed derivative',
          source: 'exp 16/data.xlsx',
          color: '#8655c1',
          points: ds.derivative!
        }]
      }} marker={17.025} /><div className="c400-readouts"><Readout label="Largest finite-difference slope" value="76 mL⁻¹" /><Readout label="Midpoint endpoint estimate" value="17.025 mL" /><Readout label="Source calculated volume" value="17.014 mL" /></div><p>The derivative peak comes from 17.00–17.05 mL, not a direct measurement at 17.025 mL. pH is dimensionless; the derivative is change in pH per mL.</p></> : <><h2>A calibration is a model to question.</h2><label>Fit to compare<select aria-label="Calibration fit" value={fit} onChange={e => F(e.target.value)}><option value="linear">Linear</option><option value="quadratic">Quadratic</option></select></label><Plot ds={ds} fit={(fit === 'linear' ? ds.fit1 : ds.fit2)!.coefficients} /><p role="status">Independent least-squares R² = {(fit === 'linear' ? ds.fit1 : ds.fit2)!.r2.toFixed(6)}. The source plots round these to 0.8742 and 0.9969.</p><div className="c400-table"><table><caption>Reported lines, independently checked energy using exact SI constants</caption><thead><tr><th>Source line</th><th>λ / nm</th><th>Frequency / Hz</th><th>Checked kJ/mol</th></tr></thead><tbody>{[['Red', 660.35], ['Aquatic green', 484.01], ['Aquatic violet', 423.93]].map(([label, wl]) => {
              const p = photon(wl as number);
              return <tr key={label}><th>{label}</th><td>{wl}</td><td>{n(p.frequency)}</td><td>{n(p.kjMol, 2)}</td></tr>;
            })}</tbody></table></div><p>Small differences from the source energies can reflect rounded physical constants. Calibration discrepancy is separate from arithmetic rounding; the measured violet line is not an exact theoretical Balmer wavelength.</p></>}</section>;
}
function Concept({
  type
}: {
  type: string;
}) {
  const [x, X] = useState(1),
    [stage, S] = useState(0),
    [mode, M] = useState(false),
    [mass, W] = useState(.5),
    [base, B] = useState(12.17);
  if (!['foil', 'cone', 'ions', 'copper', 'gas', 'heat', 'hess', 'lewis', 'geometry', 'antacid'].includes(type)) return null;
  const ledger = gasLedger(mode),
    st = stats([.292, .326, .336]);
  return <section className="c400-model"><p className="c400-kicker">New explanatory model · original evidence above</p>{type === 'foil' ? <><h2>A sheet, viewed from the side.</h2><label>Hypothetical aluminum mass: {n(mass, 2)} g<input aria-label="Sheet mass" type="range" min=".1" max="2" step=".05" value={mass} onChange={e => W(+e.target.value)} /></label><svg viewBox="0 0 600 170" role="img" aria-label={`Hypothetical aluminum sheet thickness ${n(thickness(mass, 200), 2)} micrometers`}><rect x="60" y="70" width="420" height={6 + mass * 20} rx="3" fill="#8655c1" /><text x="60" y="45">Area fixed at 200 cm² · ρ = 2.70 g/cm³</text><text x="60" y="150">Side thickness exaggerated for visibility.</text></svg><p className="c400-equation">t = m/(ρA) = {n(thickness(mass, 200), 3)} μm</p></> : type === 'cone' ? <><h2>Radius is half the diameter.</h2><svg viewBox="0 0 600 260" role="img" aria-label="Assigned cone dimensions: diameter 6.95 centimeters, height 10.29 centimeters"><path d="M300 25 L150 210 Q300 265 450 210 Z" fill="#d9e4d6" stroke="#147f78" strokeWidth="2" /><ellipse cx="300" cy="210" rx="150" ry="28" fill="#e8e2f4" stroke="#8655c1" /><line x1="300" y1="25" x2="300" y2="210" stroke="#243e3c" strokeDasharray="5 4" /><text x="315" y="125">h = 10.29 cm</text><text x="230" y="255">d = 6.95 cm</text></svg><p className="c400-equation">V = π(6.95/2)²(10.29)/3 = {n(cone(), 3)} cm³</p><p>Dimensions come from the assigned Data Set 9. Illustration is schematic.</p></> : type === 'ions' ? <><h2>What is moving through the solution?</h2><div className="c400-actions"><button aria-pressed={!mode} onClick={() => M(false)}>Dissolved ionic solute</button><button aria-pressed={mode} onClick={() => M(true)}>Molecular nonelectrolyte</button></div><svg viewBox="0 0 600 220" role="img" aria-label={mode ? 'Six neutral molecules; schematic nonelectrolyte' : 'Three sodium ions and three chloride ions; ideal charge-balanced schematic'}><rect x="30" y="20" width="540" height="180" rx="20" fill="#e2f0ed" />{Array.from({
          length: 6
        }, (_, i) => <g key={i}><circle cx={110 + i % 3 * 180} cy={70 + Math.floor(i / 3) * 85} r="30" fill={mode ? '#dad1ed' : i % 2 ? '#d1dcc0' : '#d9d0ee'} /><text x={110 + i % 3 * 180} y={76 + Math.floor(i / 3) * 85} textAnchor="middle">{mode ? 'neutral' : i % 2 ? 'Cl⁻' : 'Na⁺'}</text></g>)}</svg><p role="status">{mode ? 'Neutral dissolved molecules do not create the same population of mobile ions.' : 'Three +1 ions and three −1 ions keep net charge zero. This complete-dissociation model omits solvent molecules and ion pairing.'}</p></> : type === 'copper' ? <><h2>Keep your eye on the copper.</h2><div className="c400-stageindex">{['Cu', 'Cu²⁺', 'Cu(OH)₂', 'CuO', 'Cu²⁺', 'Cu'].map((c, i) => <button key={i} aria-label={`Copper stage ${i + 1}`} aria-pressed={stage === i} onClick={() => S(i)}>{c}</button>)}</div><div className="c400-species"><b>{['Cu(s)', 'Cu²⁺(aq)', 'Cu(OH)₂(s)', 'CuO(s)', 'Cu²⁺(aq)', 'Cu(s)'][stage]}</b><span>Oxidation state of copper: {stage === 0 || stage === 5 ? '0' : '+2'}</span></div><p role="status">Stage {stage + 1}/6. {stage === 0 || stage === 5 ? 'Metallic copper.' : 'Copper remains present in a different chemical species.'} This is an element-accounting view; companion ions, reagents and conditions are omitted.</p></> : type === 'gas' ? <><h2>A subtraction changes the composition.</h2><div className="c400-actions"><button aria-pressed={!mode} onClick={() => M(false)}>Known sample · trial 1</button><button aria-pressed={mode} onClick={() => M(true)}>Unknown 2 · trial 3</button></div><div className="c400-readouts"><Readout label="Listed raw subtraction" value={`${n(ledger.full, 1)} − ${n(ledger.empty, 1)} g`} /><Readout label="Recomputed collected water" value={`${n(ledger.mass, 1)} g`} /><Readout label="Printed derived water mass" value={`${n(ledger.printed, 1)} g`} /></div><p className="c400-equation">n = PV/RT → {n(ledger.percent, 2)}% KClO₃</p><p role="status">{mode ? 'Conditional recalculation from the printed raw readings gives about 39.3%; confirm the inconsistent source entry before correcting the original report.' : 'The printed 444.5 g subtraction is consistent. Small differences from the reported gas-law result reflect constants and rounding.'}</p></> : type === 'heat' ? <><h2>The sign travels with the energy.</h2><label>Illustrative temperature change: {x} °C<input aria-label="Temperature change" type="range" min="-20" max="20" step="1" value={x} onChange={e => X(+e.target.value)} /></label><p className="c400-equation">q = (50.0 g)(4.184 J/g·°C)({x} °C) = {n(50 * 4.184 * x, 1)} J</p><p>New constant-specific-heat example: water gains heat for ΔT &gt; 0 and loses heat for ΔT &lt; 0.</p><div className="c400-readouts"><Readout label="Mean of reported metal values" value={`${n(st.mean, 4)} J/g·°C`} /><Readout label="Population σ" value={`${n(st.population, 4)} J/g·°C`} /><Readout label="Sample s (not SEM)" value={`${n(st.sample!, 4)} J/g·°C`} /></div></> : type === 'hess' ? <><h2>Reverse a path. Reverse its sign.</h2><div className="c400-actions"><button aria-pressed={!mode} onClick={() => M(false)}>Use Part B as printed</button><button aria-pressed={mode} onClick={() => M(true)}>Reverse Part B for the sum</button></div><div className="c400-hess"><span>A<br /><b>−401 kJ/mol</b></span><span>Water formation<br /><b>−286 kJ/mol</b></span><span>{mode ? 'Reversed B' : 'B as printed'}<br /><b>{mode ? '+115' : '−115'} kJ/mol</b></span></div><p role="status">{mode ? `Combined formation ΔH = ${hess()} kJ/mol.` : 'The target combination subtracts Part B. Reverse it before adding the enthalpy terms.'}</p><p>The net target is Mg(s) + ½O₂(g) → MgO(s). These are the source’s rounded average enthalpies.</p></> : type === 'lewis' ? <><h2>One ion. Three contributors.</h2><div className="c400-actions">{[0, 1, 2].map(i => <button key={i} aria-pressed={stage === i} onClick={() => S(i)}>Contributor {i + 1}</button>)}</div><svg viewBox="0 0 600 300" role="img" aria-label={`Nitrate contributor ${stage + 1}; central nitrogen formal charge plus one, one double-bonded oxygen neutral, two single-bonded oxygens minus one; total minus one`}><text x="300" y="158" textAnchor="middle">N⁺</text>{[[300, 55], [150, 245], [450, 245]].map(([xx, yy], i) => <g key={i}><line x1={300} y1={145} x2={xx} y2={yy} stroke="#147f78" strokeWidth="3" />{stage === i && <line x1="307" y1="145" x2={xx + 7} y2={yy} stroke="#147f78" strokeWidth="2" />}<circle cx={xx} cy={yy} r="30" fill="#e7e0f3" /><text x={xx} y={yy + 6} textAnchor="middle">{stage === i ? 'O' : 'O⁻'}</text></g>)}<circle cx="300" cy="145" r="27" fill="#edf3ee" /><text x="300" y="151" textAnchor="middle">N⁺</text></svg><p role="status">Formal-charge sum: +1 + 0 − 1 − 1 = −1. Lines show bond multiplicity schematically; lone pairs are omitted. The real ion is resonance-delocalized, not switching between separate structures.</p></> : type === 'geometry' ? <><h2>Symmetry can cancel bond dipoles.</h2><label>Molecule<select aria-label="Geometry molecule" value={stage} onChange={e => S(+e.target.value)}><option value="0">CO₂ · linear</option><option value="1">H₂O · bent</option><option value="2">CH₄ · tetrahedral</option></select></label><svg viewBox="0 0 600 280" role="img" aria-label={['Linear carbon dioxide, nonpolar', 'Bent water, polar', 'Tetrahedral methane, nonpolar; schematic projection'][stage]}>{(stage === 0 ? [[155, 130], [445, 130]] : stage === 1 ? [[180, 215], [420, 215]] : [[300, 35], [165, 215], [435, 215], [300, 235]]).map(([xx, yy], i) => <g key={i}><line x1="300" y1="130" x2={xx} y2={yy} stroke="#147f78" strokeWidth="5" strokeDasharray={stage === 2 && i === 3 ? '5 5' : undefined} /><circle cx={xx} cy={yy} r="25" fill="#e1d8f0" /><text x={xx} y={yy + 6} textAnchor="middle">{stage === 0 ? 'O' : 'H'}</text></g>)}<circle cx="300" cy="130" r="30" fill="#147f78" /><text x="300" y="136" fill="white" textAnchor="middle">{stage === 1 ? 'O' : 'C'}</text></svg><p role="status">{['CO₂: 180°, linear, net dipole cancels.', 'H₂O: approximately 104.5°, bent, net dipole does not cancel.', 'CH₄: approximately 109.5°, tetrahedral, net dipole cancels.'][stage]} Drawings are schematic projections, not exact bond-angle drawings.</p></> : type === 'antacid' ? <><h2>Subtract the acid left behind.</h2><label>Hypothetical back-titration base volume: {n(base, 2)} mL<input aria-label="Back titration base volume" type="range" min="5" max="25" step=".01" value={base} onChange={e => B(+e.target.value)} /></label><p className="c400-equation">0.1081 × 0.04212 − 0.1589 × {n(base / 1000, 5)} = {n(backTitration(base), 7)} mol</p><p role="status">At the source trial-1 volume 12.17 mL, this gives 0.002619359 mol. Other slider values are hypothetical sensitivity checks. More leftover acid means less acid was neutralized by the tablet.</p></> : null}</section>;
}
function Workbook({
  names
}: {
  names: string[];
}) {
  const available = names.filter(n => n in books),
    [book, B] = useState(available[0] ?? ''),
    [page, P] = useState(0);
  if (!book) return null;
  const rows = books[book][0].rows;
  return <details className="c400-workbook"><summary>Inspect original workbook cells</summary><p>Read-only literals/formulas and saved cached values. No original workbook is edited or freshly recalculated.</p><label>Workbook<select aria-label="Chemistry workbook" value={book} onChange={e => {
        B(e.target.value);
        P(0);
      }}>{available.map(n => <option key={n}>{n}</option>)}</select></label><div className="c400-table"><table><thead><tr><th>Cell</th><th>Formula / literal</th><th>Saved result</th></tr></thead><tbody>{rows.slice(page * 7, (page + 1) * 7).flat().map(c => <tr key={c.cell}><th>{c.cell}</th><td><code>{String(c.source)}</code></td><td>{c.cached === null ? 'Not saved' : String(c.cached)}</td></tr>)}</tbody></table></div><div className="c400-actions"><button disabled={page === 0} onClick={() => P(x => x - 1)}>Previous rows</button><button disabled={(page + 1) * 7 >= rows.length} onClick={() => P(x => x + 1)}>Next rows</button><span role="status">Block {page + 1} of {Math.ceil(rows.length / 7)}</span></div></details>;
}
function Evidence({
  names
}: {
  names: string[];
}) {
  const pages = scanData.filter(x => names.includes(x.name)),
    [page, P] = useState(0);
  if (!pages.length) return null;
  const selected = pages[page];
  return <details className="c400-evidence"><summary>Open the original page evidence</summary>{pages.length > 1 && <label>Evidence page<select aria-label="Evidence page" value={page} onChange={e => P(+e.target.value)}>{pages.map((x, i) => <option key={x.asset} value={i}>{x.name} · PDF page {x.page}</option>)}</select></label>}<a href={scans[`./scans/${selected.asset}`]} target="_blank" rel="noreferrer"><img src={scans[`./scans/${selected.asset}`]} alt={`${selected.name}, PDF page ${selected.page}; original source content`} loading="lazy" /></a><p>{selected.name} · PDF page {selected.page}. Select image to enlarge; download full originals below.</p></details>;
}
function SourceList({
  names
}: {
  names: string[];
}) {
  const [filter, F] = useState('');
  const ordered = [...names].sort((a, b) => {
    const get = (s: string) => {
      const m = s.match(/(?:Assignment|Homework|worksheet|HW)\s*#?\s*(\d+)/i);
      return m ? +m[1] : 0;
    };
    return get(a) - get(b) || a.localeCompare(b);
  });
  return <details className="c400-sourcefiles" open={names.length <= 5}><summary>{names.length} source file records</summary>{names.length > 8 && <input aria-label="Filter chapter sources" type="search" value={filter} onChange={e => F(e.target.value)} placeholder="Filter filenames or source roles" />}<ul>{ordered.filter(name => {
        const item = inventory.find(x => x.path === name)!;
        return (name + ' ' + item.kind + ' ' + item.summary).toLowerCase().includes(filter.toLowerCase());
      }).map(name => {
        const item = inventory.find(x => x.path === name)!;
        return <li key={name}><small>{item.kind}</small><a href={file(name)} download={name.split('/').pop()}>{name}</a><p>{item.summary}</p></li>;
      })}</ul></details>;
}
function Chapter({
  ch
}: {
  ch: typeof chapters[number];
}) {
  const [step, S] = useState(1),
    index = chapters.findIndex(c => c.id === ch.id);
  return <><header className="c400-chapterhead"><Link to="/course/chem400">← The Spectrum Lab</Link><p className="c400-kicker">{ch.tag}</p><h1>{ch.title}</h1><p>{ch.dek}</p></header><DataExplorer type={ch.model} /><div className="c400-spread"><section className="c400-source"><p className="c400-kicker">The original evidence</p><h2>{ch.question}</h2><Evidence names={ch.sources} /><SourceList names={ch.sources} /></section><section className="c400-reason"><p className="c400-kicker">New portfolio explanation</p><h2>Make the reasoning visible.</h2><ol>{ch.steps.slice(0, step).map((s, i) => <li key={s}><b>{i + 1}</b><p>{s}</p></li>)}</ol><div className="c400-actions"><button disabled={step === 1} onClick={() => S(x => x - 1)}>Previous step</button><button disabled={step === ch.steps.length} onClick={() => S(x => x + 1)}>Next step</button><button onClick={() => S(ch.steps.length)}>Show all steps</button></div><p role="status">Step {step} of {ch.steps.length}</p><aside className="c400-note"><h3>Keep the context</h3><p>{ch.note}</p></aside></section></div>{ch.review && <section className="c400-review"><p className="c400-kicker">A focused check · original unchanged</p><h2>A clearer next version.</h2><p className="c400-reviewsource">{ch.review.source}</p><div><article><small>Original record</small><p>{ch.review.original}</p></article><article><small>New check</small><p>{ch.review.checked}</p></article></div></section>}<Concept type={ch.model} /><Workbook names={ch.sources} /><nav className="c400-next" aria-label="Chemistry chapter navigation">{index > 0 && <Link to={route(chapters[index - 1].id)}>← {chapters[index - 1].title}</Link>}{index < chapters.length - 1 && <Link to={route(chapters[index + 1].id)}>{chapters[index + 1].title} →</Link>}</nav></>;
}
function Archive() {
  const [q, Q] = useState(''),
    [kind, K] = useState('All');
  const kinds = [...new Set(inventory.map(x => x.kind))],
    filtered = inventory.filter(x => (kind === 'All' || x.kind === kind) && [x.path, x.topic, x.summary].join(' ').toLowerCase().includes(q.toLowerCase()));
  return <section className="c400-archive" id="archive"><p className="c400-kicker">Every file has a place</p><h2>The complete source shelf.</h2><div className="c400-filters"><label>Find a source<input aria-label="Find a CHEM 400 source" type="search" value={q} onChange={e => Q(e.target.value)} placeholder="Experiment, worksheet or filename" /></label><label>Source role<select aria-label="Source role" value={kind} onChange={e => K(e.target.value)}>{['All', ...kinds].map(k => <option key={k}>{k}</option>)}</select></label></div><p role="status">{filtered.length} matching records · 170 total · 168 public records · 2 private forms</p>{filtered.map(x => <details key={x.path}><summary><small>{x.kind}</small><b>{x.path}</b></summary><p>{x.summary}</p><p>{x.pages ? `${x.pages} PDF pages · ` : ''}{n(x.bytes / 1024, 1)} KB</p>{x.public ? <a href={file(x.path)} download={x.path.split('/').pop()}>Download unchanged original</a> : <span>Inventory only · no public asset</span>}</details>)}</section>;
}
function Home() {
  const featured = ['spectra', 'cooling', 'titration', 'hydrogen'];
  return <><header className="c400-hero"><div><p className="c400-kicker">American River College · Spring 2022 · CHEM 400</p><h1>The Spectrum<br /><em>Lab.</em></h1><p className="c400-lead">Read the light.<br />Follow the heat.<br />Question the result.</p><a className="c400-primary" href="#projects">Enter the data workbench ↗</a><p className="c400-subtitle">General Chemistry I · Dr. Brian Weissbart</p></div><div className="c400-heroinstrument"><span className="c400-kicker">A course told through its data</span><svg viewBox="0 0 510 260" role="img" aria-label="Three reported hydrogen lines at 423.93, 484.01 and 660.35 nanometers, placed on a wavelength axis"><defs><linearGradient id="c400-spectrum"><stop offset="0" stopColor="#6859b8" /><stop offset=".3" stopColor="#3681b8" /><stop offset=".5" stopColor="#68a678" /><stop offset=".75" stopColor="#d6af68" /><stop offset="1" stopColor="#b64a55" /></linearGradient></defs><rect x="25" y="50" width="455" height="150" rx="8" fill="#182c30" /><rect x="25" y="186" width="455" height="14" fill="url(#c400-spectrum)" />{[[423.93, '#978af4'], [484.01, '#68c1d6'], [660.35, '#ed8090']].map(([wl, col]) => <g key={wl}><line x1={25 + ((wl as number) - 400) / 350 * 455} x2={25 + ((wl as number) - 400) / 350 * 455} y1="65" y2="184" stroke={col as string} strokeWidth="5" /><text x={25 + ((wl as number) - 400) / 350 * 455} y="225" textAnchor="middle" fill="#dfe8d9">{wl}</text></g>)}<text x="25" y="28" fill="#c8d5d0">Reported hydrogen lines / nm</text></svg><div className="c400-instrumentfooter"><b>λ → ν → E</b><span>53 titration readings<br />5 dye spectra · 9 cooling traces</span></div><small>Line positions use the report’s measured calibration values.</small></div></header><div className="c400-facts"><span><b>16</b> lab/topic chapters</span><span><b>15</b> annotated worksheets</span><span><b>170</b> inventoried files</span><span><b>9</b> recorded cooling traces</span></div><section id="projects"><div className="c400-sectionhead"><div><p className="c400-kicker">Four ways into the evidence</p><h2>Start with something you can see.</h2></div><p>Inspect a recorded point, compare a trial or uncover a calculation. The rest of the archive is one step away.</p></div><div className="c400-featuregrid">{featured.map((id, i) => {
          const ch = chapters.find(c => c.id === id)!;
          return <Link className={`c400-feature f${i}`} key={id} to={route(id)}><small>{ch.tag}</small><div className="c400-cardart" aria-hidden="true">{i === 0 ? <div className="c400-bars">{[30, 70, 100, 55, 85, 40, 65, 90, 60].map((h, j) => <i key={j} style={{
                  height: h + '%',
                  background: ['#6859b8', '#3277d8', '#278d65', '#bd860c', '#c64b5a'][j % 5]
                }} />)}</div> : i === 1 ? <svg viewBox="0 0 300 90"><path d="M5 5 Q60 65 120 65 L290 70 M5 20 Q60 76 120 76 L290 80 M5 15 Q60 50 120 50 L290 60" fill="none" stroke="currentColor" strokeWidth="2" /></svg> : i === 2 ? <svg viewBox="0 0 300 90"><path d="M5 85 C130 85 130 80 147 48 S151 8 295 8" fill="none" stroke="currentColor" strokeWidth="3" /></svg> : <b>n = 3 → 2</b>}</div><h3>{ch.title}</h3><p>{ch.dek}</p><span>Open the workbench ↗</span></Link>;
        })}</div><small className="c400-artnote">Card marks are schematic previews; the project pages show the supplied numerical data.</small></section><section className="c400-story"><p className="c400-kicker">A notebook that can question itself</p><h2>The strongest result<br />has a traceable path.</h2><div><p><b>17.025 mL</b><span>The derivative supports the reported endpoint estimate.</span></p><p><b>0.612 → 1.633 mol/kg</b><span>An intermediate value needs correction, while the final molar mass still agrees.</span></p><p><b>Visible ≠ absorbed</b><span>The raw spectra reveal what a color summary can hide.</span></p></div></section><section id="chapters"><div className="c400-sectionhead"><div><p className="c400-kicker">The full collection · experiment order</p><h2>Every stage of the course.</h2></div><p>Sixteen lab/topic chapters plus homework and worksheet shelves. Missing experiments are not filled with invented work.</p></div><div className="c400-chaptergrid">{chapters.map(ch => <Link key={ch.id} to={route(ch.id)}><small>{ch.tag}</small><h3>{ch.title}</h3><p>{ch.dek}</p><span>{ch.sources.length} source records ↗</span></Link>)}</div></section><Archive /><details className="c400-editorial"><summary>About this edition and its evidence</summary><p>CHEM 400, American River College, Spring 2022, Dr. Brian Weissbart is confirmed by the supplied syllabus. The archive contains 170 files. All are inventoried; 168 public records use 167 distinct byte-identical original assets because the colorimetry final report appears twice. Two liability forms are excluded from public installation.</p><p>Course handouts, assigned data, student reports, worksheet templates, chart exports and standalone covers have different source roles. They are not counted as separate completed experiments. Experiment 3 has a handout only; Experiment 4 is absent. Two Assignment 11-labeled problem sets are retained independently. The Experiment 8 cover repeats the earlier gas-law title, while the content is calorimetry.</p><p>Graphs identify their source files. All numerical spectral/cooling points are retained; the spectrum display intentionally spans 400–750 nm. Titration volume and derivative values are newly computed from literal workbook readings. New models are labeled and never presented as additional measured trials. Read-only workbook cells expose source formulas and saved values without changing originals.</p><p>Focused corrections preserve the original record. Uncertain entries and concentration units remain qualified; the archive is not an exhaustive grading of every handwritten answer. Historical handout handling/disposal statements remain historical course material, rather than new instructions. No missing measurements or grades are invented.</p></details></>;
}
export function Chem400() {
  const {
      assignmentSlug
    } = useParams(),
    [retry, R] = useState(0),
    [state, S] = useState({
      loading: true,
      error: '',
      visible: false
    });
  const ch = chapters.find(c => c.id === assignmentSlug);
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
        const [c, a] = await Promise.all([fetchCourseById('chem400'), fetchAssignmentsByCourse('chem400')]);
        if (c.error) throw c.error;
        if (a.error) throw a.error;
        if (!c.data?.is_visible) throw Error('Course unavailable.');
        if (active) S({
          loading: false,
          error: '',
          visible: (a.data ?? []).some(x => x.id === '3feff21d-5806-4741-8c5b-1f4e7118f8d3' && x.is_visible)
        });
      } catch (e) {
        if (active) S({
          loading: false,
          error: (e as Error).message || 'Could not open the spectrum lab.',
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
    document.title = `${ch?.title ?? 'The Spectrum Lab'} | CHEM 400`;
    return () => {
      document.title = old;
    };
  }, [ch]);
  return <article className="c400"><nav className="c400-breadcrumb"><Link to="/subject/chemistry">Chemistry</Link><span>CHEM 400 · The Spectrum Lab</span></nav>{state.loading ? <p role="status">Opening the spectrum lab…</p> : state.error ? <section role="alert"><h1>Lab unavailable</h1><p>{state.error}</p><button onClick={() => R(x => x + 1)}>Try again</button></section> : !state.visible ? <h1>Showcase unavailable</h1> : ch ? <Chapter key={ch.id} ch={ch} /> : assignmentSlug && assignmentSlug !== 'explore' ? <><h1>Page not found</h1><Link to="/course/chem400">Return to the spectrum lab</Link></> : <Home />}</article>;
}
