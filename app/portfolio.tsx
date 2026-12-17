'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { BrainCircuit, Network, Languages, Files, Sparkles, Database, ChartColumn, CodeXml, Mail, MessageCircle, AtSign, BriefcaseBusiness, ArrowRight, Download, LockKeyhole, MapPin, X, Send, Pause, Play } from 'lucide-react'
import type { Data } from './db'
const icons = { BrainCircuit, Network, Languages, Files, Sparkles, Database, ChartColumn, CodeXml }
const pages = ['home', 'skills', 'projects', 'contact']
function Scene({ id, path, paused }: { id: string, path: string, paused: boolean }) {
    const ref = useRef<HTMLVideoElement>(null)
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
    const y = useTransform(scrollYProgress, [0, 1], [-70, 70])
    const scale = useTransform(scrollYProgress, [0, .5, 1], [.9, 1.04, .95])
    useEffect(() => { const v = ref.current!; if (paused) v.pause(); else v.play().catch(() => { }) }, [paused])
    const pills = id === 'home' ? ['LLMs', 'PyTorch', 'Computer Vision', 'RAG'] : id === 'contact' ? ['LET’S CHAT', 'OPEN FOR WORK'] : []
    return <div className="scene" aria-hidden><motion.video ref={ref} style={id === 'skills' && !paused ? { y, scale } : {}} src={path} muted loop autoPlay playsInline preload="metadata" /><div className="orbit">{pills.map(t => <span className="glass" key={t}>{t}</span>)}</div></div>
}
export default function Portfolio({ profile: p, skills, projects, contacts }: Data) {
    const [active, set] = useState('home'), [stop, toggle] = useState(false)
    const reduced = useReducedMotion()
    const paused = stop || !!reduced
    useEffect(() => {
        const update = () => set(pages.filter(id => document.getElementById(id)!.getBoundingClientRect().top <= innerHeight * .45).pop() || 'home')
        update(); window.addEventListener('scroll', update); return () => window.removeEventListener('scroll', update)
    }, [])
    const scene = (id: string) => <Scene id={id} path={(p.animationPaths as Record<string, string>)[id]} paused={paused} />
    const resume = [p.name, p.title, p.bio, 'SKILLS', ...skills.map(s => s.name + ' — ' + s.category), 'PROJECTS', ...projects.map(s => s.title + ' — ' + s.description), ...contacts.map(c => c.value)].join('\n\n')
    return <main className={paused ? 'paused' : ''} onPointerMove={e => { if (!paused) { e.currentTarget.style.setProperty('--mx', (e.clientX / innerWidth - .5) * 28 + 'px'); e.currentTarget.style.setProperty('--my', (e.clientY / innerHeight - .5) * 22 + 'px') } }}>
        <header className="glass"><a className="brand" href="#home">{p.name.split(' ')[0]} // AI ENGINEER</a>
            <nav>{pages.map(id => <a key={id} aria-current={active === id ? 'location' : undefined} href={'#' + id}>{id}</a>)}</nav>
            <div className="flex items-center gap-3"><a href="#contact" className="available"><i />Available for work</a>{!reduced && <button aria-label={stop ? 'Play animations' : 'Pause animations'} onClick={() => toggle(!stop)}>{stop ? <Play size={16} /> : <Pause size={16} />}</button>}<a href="/admin" aria-label="Admin"><LockKeyhole size={17} /></a></div></header>
        <section id="home"><div className="copy"><small>{p.title}</small><h1>Hi I’m {p.name}</h1><h3>{p.subtitle}</h3><p>{p.bio}</p>
            <div className="actions"><a href="#projects">Explore My Work <ArrowRight /></a><a download={p.resumeUrl || 'Satyam-Chaturvedi.txt'} href={p.resumeUrl || 'data:text/plain;charset=utf-8,' + encodeURIComponent(resume)}>Download Resume <Download /></a></div>
            <div className="stats">{(p.stats as string[]).map((s, i) => <div key={i} className="glass"><b>{s.split('|')[0]}</b>{s.split('|')[1]}</div>)}</div></div>
            {scene('home')}<footer className="glass"><span><MapPin />Based in India · Working globally</span><a href="#contact">Let’s build together <ArrowRight /></a></footer></section>
        <section id="skills"><div className="copy"><small>02 // Tech stack & expertise</small><h2>Skills & expertise</h2><p>Tools I use to train models, retrieve data and deliver predictions.</p>
            <div className="cards skills">{skills.map(s => { const Icon = icons[s.icon as keyof typeof icons] || CodeXml; return <article key={s.id} className="glass"><Icon /><h4>{s.name}</h4><span>{s.category}</span></article> })}</div></div>{scene('skills')}</section>
        <section id="projects"><div className="copy"><small>03 // Featured work & models</small><h2>Projects</h2><p>Selected work in predictive modeling and language processing.</p>
            <div className="cards">{projects.map((s, i) => <article key={s.id} className="glass"><div className="flex justify-between items-center"><small>{String(i + 1).padStart(2, '0')} {s.featured ? '// Featured' : ''}</small><span>{s.status}</span></div><h4>{s.title}</h4><p>{s.description}</p>{s.tags.split(',').map((t, j) => <span key={j}>{t.trim()}</span>)}<div className="flex gap-4 mt-4 font-semibold">{s.githubUrl && <a href={s.githubUrl}>View Code ↗</a>}{s.liveUrl && <a href={s.liveUrl}>Live Link ↗</a>}{!s.githubUrl && !s.liveUrl && <a href="#contact">Request details →</a>}</div></article>)}{p.comingSoon && <details className="glass"><summary>＋ More Projects Coming Soon</summary><a href="#contact">Ask about upcoming work →</a></details>}</div></div>{scene('projects')}</section>
        <section id="contact"><div className="copy"><small>04 // Get in touch</small><h2>Let’s build something</h2><p>Have a project in mind? I’m open to AI engineering roles and collaborations.</p>
            <div className="cards">{contacts.map(c => {
                const Icon = ({ GitHub: CodeXml, LinkedIn: BriefcaseBusiness, WhatsApp: MessageCircle, Email: Mail } as Record<string, typeof Mail>)[c.platform] || AtSign
                const href = c.url || (c.value && (c.platform === 'Email' ? 'mailto:' + c.value : c.platform === 'WhatsApp' ? 'https://wa.me/' + c.value.replace(/\D/g, '') : ''))
                return <a className="glass" key={c.id} href={href || undefined}><Icon /><h4>{c.platform}</h4><p>{c.value}</p>{href ? c.label + ' ↗' : 'Details coming soon'}</a>
            })}</div></div>{scene('contact')}<footer className="glass">© 2026 {p.name} · AI / ML Engineer<a href="#home">Back to top ↑</a></footer></section>
        {p.chatbot && <Chat endpoint={p.endpoint} name={p.name.split(' ')[0]} />}</main>
}
function Chat({ endpoint, name }: { endpoint: string, name: string }) {
    const [open, set] = useState(false), [log, write] = useState<string[]>([]), [busy, wait] = useState(false)
    const box = useRef<HTMLDivElement>(null)
    useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight }, [log, open])
    return <aside>{open ? <motion.div className="glass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}><button className="float-right" aria-label="Close" onClick={() => set(false)}><X /></button><b>Portfolio assistant</b><div ref={box}>Ask about skills, projects or contact details.{log.map((t, i) => <p key={i}>{t}</p>)}{busy && '…'}</div><form className="flex gap-2" onSubmit={async e => {
        e.preventDefault(); const field = e.currentTarget.elements.namedItem('question') as HTMLInputElement
        const message = field.value.trim(); if (!message || busy) return
        field.value = ''; write(l => [...l, message]); wait(true)
        try {
            const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }), signal: AbortSignal.timeout(20000) })
            const { reply } = await res.json(); if (typeof reply !== 'string') throw Error(); write(l => [...l, reply])
        } catch { write(l => [...l, 'Unable to answer. Please try again.']) } finally { wait(false) }
    }}><input autoFocus name="question" placeholder="Your question" maxLength={1000} /><button disabled={busy} aria-label="Send"><Send /></button></form></motion.div> : <button className="glass" onClick={() => set(true)}><Sparkles size={18} />Ask {name}’s AI</button>}</aside>
}
