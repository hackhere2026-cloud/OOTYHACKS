import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Check, Code2, Cpu, ExternalLink, LockKeyhole, Share2, Sparkles, Volume2, VolumeX, X } from 'lucide-react';

type Phase = 'welcome' | 'game' | 'victory' | 'reveal' | 'lost';
const memoryPattern = [0, 4, 8];

function playTone(freq: number, duration = 0.12) {
  try { const ctx = new AudioContext(); const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.frequency.value = freq; osc.type = 'sine'; gain.gain.setValueAtTime(0.07, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration); osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + duration); osc.onended = () => void ctx.close(); } catch { /* Audio is optional. */ }
}

function Background() {
  return <div className="ambient" aria-hidden="true"><div className="grid" /><div className="orb orb-a" /><div className="orb orb-b" /><div className="scanline" /></div>;
}
function SoundControls({ muted, toggle }: { muted: boolean; toggle: () => void }) {
  return <button className="sound-control" onClick={toggle} aria-label={muted ? 'Enable sound' : 'Mute sound'}>{muted ? <VolumeX size={17} /> : <Volume2 size={17} />}<span>{muted ? 'SOUND OFF' : 'SOUND ON'}</span></button>;
}
function ProgressBar({ step }: { step: number }) {
  return <div className="progress-wrap"><div className="progress-label"><span>CHALLENGE {String(step + 1).padStart(2, '0')}</span><span>0{step + 1} <i>/</i> 03</span></div><div className="progress-track"><motion.div className="progress-fill" animate={{ width: `${((step + 1) / 3) * 100}%` }} transition={{ duration: 0.5 }} /></div></div>;
}
function WelcomeScreen({ start }: { start: () => void }) {
  return <motion.main className="welcome screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }}>
    <div className="topline"><span className="brand-mark"><span className="brand-dot" /> HACKHERE <b>×</b> OOTY</span><span className="edition">A MINI GAME EXPERIENCE</span></div>
    <div className="welcome-content">
      <motion.div className="eyebrow" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .15 }}><span className="eyebrow-line" /> YOUR ACCESS IS WAITING</motion.div>
      <motion.h1 initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .25 }}><span>THINK YOU CAN</span><br />HACK YOUR WAY<br /><em>THROUGH?</em></motion.h1>
      <motion.p className="welcome-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .45 }}>Complete the challenge.<br />Unlock the surprise.</motion.p>
      <motion.button className="primary-button" onClick={start} whileHover={{ scale: 1.025 }} whileTap={{ scale: .98 }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .55 }}><span>START HACKING</span><ArrowRight size={18} /></motion.button>
      <motion.div className="welcome-meta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .7 }}><span><LockKeyhole size={13} /> 3 QUICK CHALLENGES</span><span className="meta-separator" /><span>45 SECONDS ON THE CLOCK</span></motion.div>
    </div>
    <div className="welcome-side-note">PRESS START TO INITIATE <ArrowDown size={13} /></div>
    <div className="corner-code">SYS.001 / ENCRYPTED</div>
  </motion.main>;
}
function GameScreen({ seconds, onWin }: { seconds: number; onWin: () => void }) {
  const [round, setRound] = useState(0);
  const [patternIndex, setPatternIndex] = useState(0);
  const [activeTile, setActiveTile] = useState(-1);
  const [inputIndex, setInputIndex] = useState(0);
  const [wrongPattern, setWrongPattern] = useState(false);
  const [hits, setHits] = useState(0);
  const [mole, setMole] = useState(4);
  const [pin, setPin] = useState('');
  const [pinWrong, setPinWrong] = useState(false);
  const [roundClear, setRoundClear] = useState(false);

  useEffect(() => {
    if (round !== 0 || patternIndex >= memoryPattern.length) return;
    const timer = window.setTimeout(() => {
      setActiveTile(memoryPattern[patternIndex]);
      const hide = window.setTimeout(() => { setActiveTile(-1); setPatternIndex(i => i + 1); }, 620);
      return () => window.clearTimeout(hide);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [round, patternIndex]);

  useEffect(() => {
    if (round !== 1) return;
    const interval = window.setInterval(() => setMole(Math.floor(Math.random() * 9)), 1100);
    return () => window.clearInterval(interval);
  }, [round]);

  const nextRound = () => {
    setRoundClear(true);
    window.setTimeout(() => {
      setRoundClear(false);
      if (round === 2) onWin();
      else setRound(r => r + 1);
    }, 600);
  };
  const tapPattern = (tile: number) => {
    if (roundClear || patternIndex < memoryPattern.length || wrongPattern) return;
    if (tile === memoryPattern[inputIndex]) {
      if (inputIndex + 1 === memoryPattern.length) nextRound();
      else setInputIndex(i => i + 1);
    } else {
      setWrongPattern(true);
      window.setTimeout(() => setWrongPattern(false), 550);
    }
  };
  const tapMole = (tile: number) => {
    if (tile !== mole || roundClear) return;
    if (hits + 1 >= 2) nextRound();
    else { setHits(h => h + 1); setMole(Math.floor(Math.random() * 9)); }
  };
  const pressPin = (digit: string) => {
    if (pin.length >= 3 || roundClear) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 3) {
      if (next === '234') nextRound();
      else {
        setPinWrong(true);
        window.setTimeout(() => { setPin(''); setPinWrong(false); }, 550);
      }
    }
  };
  const titles = ['TRACE THE SIGNAL', 'CATCH THE PACKETS', 'CRACK THE PIN'];
  const subtitles = ['Watch 3 lights. Tap them back in order — misses are free.', 'Tap the glowing packet twice. It waits for you.', 'Start at 2, then count up. Enter the 3-digit code.'];
  return <motion.main className="game screen" key="game" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
    <div className="topline"><span className="brand-mark"><span className="brand-dot" /> HACK THE CODE</span><div className={`timer ${seconds <= 10 ? 'urgent' : ''}`}><span className="timer-pulse" />00:{String(seconds).padStart(2, '0')}</div></div>
    <section className="game-panel"><ProgressBar step={round} /><div className="question-area"><motion.div className="question-icon" key={round} initial={{ rotate: -12, scale: .7 }} animate={{ rotate: 0, scale: 1 }}><Code2 size={21} /></motion.div><div className="question-tag">{['01 / MEMORY', '02 / REFLEX', '03 / CODEBREAK'][round]}</div><h2>{titles[round]}</h2><p className="answer-hint">{subtitles[round]}</p>
      <AnimatePresence mode="wait"><motion.div key={round} className="minigame" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
        {round < 2 && <div className="node-grid">{Array.from({ length: 9 }, (_, i) => <button key={i} aria-label={`Node ${i + 1}`} className={`node ${activeTile === i ? 'lit' : ''} ${round === 1 && mole === i ? 'packet' : ''} ${wrongPattern ? 'shake' : ''}`} onClick={() => round === 0 ? tapPattern(i) : tapMole(i)}><span>{round === 1 && mole === i ? '◆' : String(i + 1).padStart(2, '0')}</span></button>)}</div>}
        {round === 0 && <div className="mini-status">{patternIndex < memoryPattern.length ? <><span className="status-dot" /> WATCH THE SEQUENCE</> : <>{inputIndex} <i>/</i> {memoryPattern.length} NODES REPLAYED</>}</div>}
        {round === 1 && <div className="mini-status"><span className="status-dot" /> PACKETS CAUGHT <b>{hits}<i> / </i>2</b></div>}
        {round === 2 && <><div className="pin-clue"><span>DECRYPTION CLUE</span><b>2 <i>→</i> next number <i>→</i> next number</b></div><div className={`pin-display ${pinWrong ? 'pin-error' : ''}`} aria-label="Entered pin">{[0, 1, 2].map(i => <span key={i} className={pin[i] ? 'filled' : ''}>{pin[i] ?? '•'}</span>)}</div><div className="keypad">{['1','2','3','4','5','6'].map(d => <button key={d} onClick={() => pressPin(d)}>{d}</button>)}<button className="key-clear" onClick={() => setPin('')}>CLR</button><button onClick={() => pressPin('0')}>0</button><button className="key-clear" onClick={() => { setPin(''); setPinWrong(false); }}><X size={15} /></button></div></>}
      </motion.div></AnimatePresence>
      <AnimatePresence>{roundClear && <motion.div className="round-clear" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>NODE BREACHED <Check size={16} /></motion.div>}</AnimatePresence>
    </div></section><div className="game-footer"><span>HACK THE CODE <i>•</i> FIELD TEST 001</span><span>KEEP MOVING. YOU'VE GOT THIS.</span></div>
  </motion.main>;
}
function VictoryScreen({ onReveal }: { onReveal: () => void }) {
  return <motion.main className="victory screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><div className="victory-rings" /><div className="confetti" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 5) % 100}%`, animationDelay: `${-(i * .11)}s`, backgroundColor: `hsl(${(i * 47) % 360} 90% 68%)` }} />)}</div><motion.div className="victory-content" initial={{ scale: .85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 90 }}><div className="access-icon"><Check size={27} /></div><div className="eyebrow centered"><span className="eyebrow-line" /> SYSTEM OVERRIDE <span className="eyebrow-line" /></div><h1>ACCESS<br /><em>GRANTED</em></h1><p>YOU CRACKED THE CODE!</p><div className="victory-tease">BUT THAT'S NOT ALL<span>•••</span></div><button className="reveal-button" onClick={onReveal}>UNLOCK THE SURPRISE <Sparkles size={16} /></button></motion.div></motion.main>;
}
function AnnouncementReveal({ restart }: { restart: () => void }) {
  const [copied, setCopied] = useState(false);
  const share = async () => { const text = 'I cracked the code. OOTY HACKS by HACKHERE is coming — ₹50,000 prize pool, 24 hours, and more. Join me!'; try { if (navigator.share) await navigator.share({ title: 'OOTY HACKS by HACKHERE', text, url: window.location.href }); else { await navigator.clipboard.writeText(`${text} ${window.location.href}`); setCopied(true); window.setTimeout(() => setCopied(false), 2200); } } catch { /* Share sheet dismissed. */ } };
  return <motion.main className="reveal screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><div className="mountains" aria-hidden="true"><div className="mountain far" /><div className="mountain near" /><div className="mountain ridge" /></div><div className="reveal-stars" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 73 + 7) % 100}%`, top: `${(i * 47 + 4) % 65}%`, animationDuration: `${1.3 + (i % 8) * .3}s` }} />)}</div><div className="reveal-top"><span className="brand-mark"><span className="brand-dot" /> HACKHERE PRESENTS</span><span>UNLOCKED / 001</span></div><div className="reveal-content"><motion.div className="reveal-kicker" initial={{ letterSpacing: '0.3em', opacity: 0 }} animate={{ letterSpacing: '.22em', opacity: 1 }} transition={{ delay: .15 }}>SOMETHING BIG IS COMING...</motion.div><motion.h1 initial={{ y: 25, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .4 }}>OOTY<br /><span>HACKS</span></motion.h1><motion.div className="byline" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .7 }}><span /> BY HACKHERE <span /></motion.div><motion.div className="event-facts" initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .9 }}><div className="fact"><b>₹50,000</b><small>PRIZE POOL</small></div><span className="fact-divider" /><div className="fact"><b>24 HRS</b><small>NON-STOP BUILD</small></div><span className="fact-divider" /><div className="fact"><b>∞</b><small>INTERNSHIP OPPORTUNITIES</small></div></motion.div><motion.div className="extra-perks" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}><span><Cpu size={14} /> AI CREDITS</span><i /> NETWORKING <i /> LEARNING</motion.div><motion.p className="closing-line" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.25 }}>YOU UNLOCKED THE EXPERIENCE.<br /><b>NOW COME BUILD THE FUTURE.</b></motion.p><motion.div className="reveal-actions" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.45 }}><a className="register-button" href="https://unstop.com/hackathons/ooty-hacks-hackhere-1768100" target="_blank" rel="noreferrer">REGISTER NOW <ExternalLink size={16} /></a><button className="share-button" onClick={share}><Share2 size={16} /> {copied ? 'LINK COPIED' : 'SHARE'}</button></motion.div></div><div className="reveal-footer"><span>OOTY, INDIA</span><span>THE FUTURE IS YOURS TO BUILD</span><button onClick={restart}>REPLAY EXPERIENCE</button></div></motion.main>;
}
function LostScreen({ restart }: { restart: () => void }) {
  return <motion.main className="lost screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><div className="lost-content"><div className="eyebrow centered"><span className="eyebrow-line" /> TIME EXPIRED <span className="eyebrow-line" /></div><h1>THE CODE<br /><em>SLIPPED AWAY.</em></h1><p>Every good hacker gets another shot.</p><button className="primary-button" onClick={restart}><span>TRY AGAIN</span><ArrowRight size={18} /></button></div></motion.main>;
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('welcome'); const [seconds, setSeconds] = useState(45); const [muted, setMuted] = useState(false);
  const restart = useCallback(() => { setSeconds(45); setPhase('welcome'); }, []);
  useEffect(() => { if (phase !== 'game') return; if (seconds <= 0) { setPhase('lost'); return; } const timer = window.setTimeout(() => setSeconds(s => s - 1), 1000); return () => window.clearTimeout(timer); }, [phase, seconds]);
  const start = () => { setSeconds(45); setPhase('game'); };
  const win = () => { setPhase('victory'); if (!muted) { playTone(660, .18); window.setTimeout(() => playTone(880, .3), 150); } };
  const goReveal = () => { setPhase('reveal'); };
  const toggleSound = () => setMuted(v => !v);
  return <div className="app-shell"><Background /><SoundControls muted={muted} toggle={toggleSound} /><AnimatePresence mode="wait">{phase === 'welcome' && <WelcomeScreen key="welcome" start={start} />}{phase === 'game' && <GameScreen key="game" seconds={seconds} onWin={win} />}{phase === 'victory' && <VictoryScreen key="victory" onReveal={goReveal} />}{phase === 'reveal' && <AnnouncementReveal key="reveal" restart={restart} />}{phase === 'lost' && <LostScreen key="lost" restart={restart} />}</AnimatePresence><div className="persistent-mark">HACKHERE <span>© 2025</span></div></div>;
}
