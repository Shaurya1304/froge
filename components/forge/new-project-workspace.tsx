'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowRight, Check, ChevronRight, CircleHelp, FileText, Paperclip, Plus, Send, ShieldCheck, Sparkles, Upload, X } from 'lucide-react'
import { demoProjectOptions, getDemoProjectId, scriptedProjectDemos, type DemoMessage, type DemoProjectId, type ProjectBrief } from '@/lib/project-demo'
import { Modal, Reveal, WorkspaceShell } from '@/components/forge/shared'

type ChatMessage = DemoMessage

function updateBrief(current: ProjectBrief, message: string, demoProjectId: DemoProjectId): ProjectBrief {
  const text = message.trim()
  const lower = text.toLowerCase()
  const next = { ...current, features: [...current.features], stack: [...current.stack], confirmed: [...current.confirmed], assumptions: [...current.assumptions], recommendations: [...current.recommendations], openQuestions: [...current.openQuestions] }
  const removeQuestion = (part: string) => { next.openQuestions = next.openQuestions.filter(question => !question.toLowerCase().includes(part)) }
  if (lower.includes('internal') || lower.includes('team')) { next.audience = 'Internal team'; next.audienceConfirmed = true; next.confirmed = [...new Set([...next.confirmed, 'Internal team audience'])]; removeQuestion('which teams') }
  if (lower.includes('external customer') || lower.includes('customer-facing')) { next.audience = 'External customers'; next.audienceConfirmed = true; next.confirmed = [...new Set([...next.confirmed, 'External customer audience'])]; removeQuestion('which teams') }
  if (lower.includes('both')) { next.audience = 'Internal teams and external customers'; next.audienceConfirmed = true; next.confirmed = [...new Set([...next.confirmed, 'Internal and external audiences'])]; removeQuestion('which teams') }
  if (lower.includes('pdf') || lower.includes('document')) { next.features = [...new Set([...next.features, 'PDF document support'])]; next.confirmed = [...new Set([...next.confirmed, 'PDF document support'])] }
  if (lower.includes('citation') || lower.includes('source page') || lower.includes('page number') || lower.includes('source link')) { next.features = [...new Set([...next.features, 'Source-linked answers'])]; next.confirmed = [...new Set([...next.confirmed, 'Source-linked answers'])]; next.recommendations = next.recommendations.filter(item => !item.toLowerCase().includes('link answers')); removeQuestion('source citations') }
  if (lower.includes('web') || lower.includes('browser')) { next.platform = 'Web application'; next.confirmed = [...new Set([...next.confirmed, 'Web application'])]; next.assumptions = next.assumptions.filter(item => !item.toLowerCase().includes('browser-based')) }
  if (lower.includes('mobile') || lower.includes('ios') || lower.includes('android')) { next.platform = 'Mobile application'; next.confirmed = [...new Set([...next.confirmed, 'Mobile application'])] }
  const technologies = ['Next.js', 'React', 'Node.js', 'PostgreSQL', 'AWS', 'Python', 'TypeScript', 'Shopify', 'Liquid'].filter(technology => lower.includes(technology.toLowerCase()))
  if (technologies.length) { next.stack = [...new Set([...next.stack, ...technologies])]; next.confirmed = [...new Set([...next.confirmed, `Technology preference: ${technologies.join(', ')}`])] }
  if (demoProjectId === 'shopify-storefront') {
    if (lower.includes('product') || lower.includes('catalog') || lower.includes('collection') || lower.includes('search') || lower.includes('filter')) {
      next.features = [...new Set([...next.features, 'Product catalog with collections and filters'])]
      next.confirmed = [...new Set([...next.confirmed, 'Product catalog with collections and filters'])]
    }
    if (lower.includes('checkout') || lower.includes('cart') || lower.includes('payment')) {
      next.features = [...new Set([...next.features, 'Secure checkout and order confirmation'])]
      next.confirmed = [...new Set([...next.confirmed, 'Secure checkout and order confirmation'])]
    }
    if (lower.includes('shopify') || lower.includes('storefront') || lower.includes('online store')) {
      next.platform = 'Web application'
      next.confirmed = [...new Set([...next.confirmed, 'Web storefront'])]
    }
  }
  if (lower.includes('budget') || lower.includes('₹') || lower.includes('lakh') || lower.includes('usd') || lower.includes('$')) { next.budget = `${text} · needs validation`; removeQuestion('budget') }
  if (lower.includes('launch') || lower.includes('deadline') || lower.includes('by ') || lower.includes('week') || lower.includes('month')) { next.timeline = `${text} · needs validation`; removeQuestion('launch window') }
  if (!next.openQuestions.some(question => question.toLowerCase().includes('access model')) && (lower.includes('private workspace') || lower.includes('shared library'))) next.openQuestions.push('How should workspace access be managed?')
  return next
}

export default function NewProjectPage() {
  const router = useRouter()
  const [demoProjectId, setDemoProjectId] = useState<DemoProjectId>('ai-document-assistant')
  const activeDemo = scriptedProjectDemos[demoProjectId]
  const activeProject = activeDemo.project
  const [messages, setMessages] = useState<ChatMessage[]>(activeDemo.initialMessages)
  const [isDemoPlaying, setIsDemoPlaying] = useState(false)
  const [isAssistantTyping, setIsAssistantTyping] = useState(false)
  const [typingMessageIndex, setTypingMessageIndex] = useState<number | null>(null)
  const playbackRun = useRef(0)
  const [draft, setDraft] = useState('')
  const [saved, setSaved] = useState(false)
  const [attachments, setAttachments] = useState<string[]>([])
  const [brief, setBrief] = useState<ProjectBrief>(activeDemo.initialBrief)
  const [demoStep, setDemoStep] = useState(0)
  const [userTurns, setUserTurns] = useState(1)
  const [conversationMenu, setConversationMenu] = useState(false)
  const [briefMenu, setBriefMenu] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [conversationWidth, setConversationWidth] = useState(58)
  const resizing = useRef(false)
  const workspaceRef = useRef<HTMLDivElement>(null)
  const transcriptRef = useRef<HTMLDivElement>(null)
  const completion = Math.min(92, 34 + brief.confirmed.length * 7 + (brief.audienceConfirmed ? 8 : 0) + (brief.platform !== 'Not specified' ? 8 : 0) + (brief.stack.length ? 8 : 0) + (brief.budget !== 'Not discussed' ? 8 : 0) + (brief.timeline !== 'Not discussed' ? 8 : 0))
  const activeStep = demoStep === activeDemo.suggestedAnswers.length ? 1 : 0
  useEffect(() => {
    const stored = sessionStorage.getItem('forge-project-draft')
    if (!stored) return
    try {
      const parsed = JSON.parse(stored)
      const storedProjectId = getDemoProjectId(parsed.demoProjectId)
      const storedDemo = scriptedProjectDemos[storedProjectId]
      setDemoProjectId(storedProjectId)
      setMessages(parsed.messages ?? storedDemo.initialMessages)
      setUserTurns(parsed.turns ?? 1)
      setBrief(parsed.brief ?? storedDemo.initialBrief)
      setAttachments(parsed.attachments ?? [])
      setDemoStep(Number.isInteger(parsed.demoStep) ? Math.min(storedDemo.suggestedAnswers.length, Math.max(0, parsed.demoStep)) : 0)
    } catch {
      sessionStorage.removeItem('forge-project-draft')
    }
  }, [])
  useEffect(() => () => { playbackRun.current += 1 }, [])
  useEffect(() => { transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior:isDemoPlaying?'auto':'smooth' }) }, [messages, isAssistantTyping, isDemoPlaying])
  const send = (value = draft) => {
    const text = value.trim()
    if (!text || isDemoPlaying) return
    const now = new Date().toLocaleTimeString([], { hour:'numeric', minute:'2-digit' })
    setMessages(current => [...current, { role:'user', text, time:now }, { role:'assistant', text:activeDemo.replies[demoStep] ?? `I’ve added “${text}” to the ${activeProject.title} demo brief. Replay the walkthrough to see its full scripted path.`, time:now }])
    setBrief(current => updateBrief(current, text, demoProjectId))
    setDraft(''); setUserTurns(turns => turns + 1); setDemoStep(step => Math.min(activeDemo.suggestedAnswers.length, step + 1)); setSaved(false)
  }
  const selectDemoProject = (projectId: DemoProjectId) => {
    playbackRun.current += 1
    setIsDemoPlaying(false)
    setIsAssistantTyping(false)
    setTypingMessageIndex(null)
    const nextDemo = scriptedProjectDemos[projectId]
    sessionStorage.removeItem('forge-project-draft')
    setDemoProjectId(projectId)
    setMessages(nextDemo.initialMessages)
    setBrief(nextDemo.initialBrief)
    setAttachments([])
    setDraft('')
    setUserTurns(1)
    setDemoStep(0)
    setSaved(false)
  }
  const runDemo = async () => {
    if (isDemoPlaying) return
    const projectId = demoProjectId
    const demo = scriptedProjectDemos[projectId]
    const runId = ++playbackRun.current
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const typingDelay = reducedMotion ? 0 : 16
    const pause = (duration: number) => new Promise<void>(resolve => window.setTimeout(resolve, duration))
    const isCurrentRun = () => playbackRun.current === runId
    setIsDemoPlaying(true)
    setIsAssistantTyping(false)
    setTypingMessageIndex(null)
    setMessages([])
    setBrief(demo.initialBrief)
    setAttachments([])
    setDraft('')
    setUserTurns(1)
    setDemoStep(0)
    setConversationMenu(false)
    setSaved(false)
    sessionStorage.removeItem('forge-project-draft')

    let completedAnswers = 0
    for (let index = 0; index < demo.completedMessages.length; index += 1) {
      const message = demo.completedMessages[index]
      if (message.role === 'assistant') {
        setIsAssistantTyping(true)
        await pause(reducedMotion ? 80 : 420)
        if (!isCurrentRun()) return
        setIsAssistantTyping(false)
      } else {
        await pause(reducedMotion ? 20 : 180)
        if (!isCurrentRun()) return
      }

      setTypingMessageIndex(index)
      setMessages(current => [...current, { ...message, text: '' }])
      const chunkSize = Math.max(1, Math.ceil(message.text.length / 72))
      for (let cursor = 0; cursor < message.text.length; cursor += chunkSize) {
        await pause(typingDelay)
        if (!isCurrentRun()) return
        const partialText = message.text.slice(0, cursor + chunkSize)
        setMessages(current => current.map((item, itemIndex) => itemIndex === index ? { ...item, text: partialText } : item))
      }
      setMessages(current => current.map((item, itemIndex) => itemIndex === index ? message : item))
      setTypingMessageIndex(null)

      if (message.role === 'user' && index > 2) {
        completedAnswers += 1
        setBrief(current => updateBrief(current, message.text, projectId))
        setDemoStep(completedAnswers)
      }
    }

    const demoDraft = { demoProjectId: projectId, messages: demo.completedMessages, turns: 5, brief: demo.completedBrief, attachments: [], demoStep: demo.suggestedAnswers.length }
    setMessages(demo.completedMessages)
    setBrief(demo.completedBrief)
    setUserTurns(demoDraft.turns)
    setDemoStep(demo.suggestedAnswers.length)
    sessionStorage.setItem('forge-project-draft', JSON.stringify(demoDraft))
    setSaved(true)
    await pause(reducedMotion ? 120 : 900)
    if (!isCurrentRun()) return
    setIsDemoPlaying(false)
    router.push(`/projects/${projectId}/specification?demo=1`)
  }
  const submit = (event: FormEvent) => { event.preventDefault(); send() }
  const enterToSubmit = (event: KeyboardEvent<HTMLTextAreaElement>) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) { event.preventDefault(); send() } }
  const saveDraft = () => { sessionStorage.setItem('forge-project-draft', JSON.stringify({ demoProjectId, messages, turns:userTurns, brief, attachments, demoStep })); setSaved(true); window.setTimeout(()=>setSaved(false),2500) }
  const updateDivider = (event: ReactPointerEvent<HTMLDivElement>) => { if (!resizing.current || !workspaceRef.current) return; const bounds = workspaceRef.current.getBoundingClientRect(); const ratio = ((event.clientX - bounds.left) / bounds.width) * 100; setConversationWidth(Math.round(Math.min(72, Math.max(36, ratio)))) }
  const resetConversation = () => { playbackRun.current += 1; setIsDemoPlaying(false); setIsAssistantTyping(false); setTypingMessageIndex(null); sessionStorage.removeItem('forge-project-draft'); setMessages(activeDemo.initialMessages); setBrief(activeDemo.initialBrief); setAttachments([]); setUserTurns(1); setDemoStep(0); setConversationMenu(false); setSaved(false) }
  const copyBrief = async () => { try { await navigator.clipboard.writeText([`Project: ${activeProject.title}`, `Audience: ${brief.audience}`, `Features: ${brief.features.join(', ')}`, `Platform: ${brief.platform}`, `Technical preferences: ${brief.stack.join(', ') || 'Not specified'}`, `Budget: ${brief.budget}`, `Timeline: ${brief.timeline}`].join('\\n')); setBriefMenu(false) } catch { setBriefMenu(false) } }
  const copyTranscript = async () => { try { await navigator.clipboard.writeText(messages.map(message => `${message.role === 'assistant' ? 'FORGE DEMO' : 'You'}: ${message.text}`).join('\\n\\n')) } catch { } finally { setConversationMenu(false) } }
  const handleDividerKey = (event: React.KeyboardEvent<HTMLDivElement>) => { if (event.key === 'ArrowLeft') { event.preventDefault(); setConversationWidth(width => Math.max(36, width - 3)) } if (event.key === 'ArrowRight') { event.preventDefault(); setConversationWidth(width => Math.min(72, width + 3)) } }
  return <WorkspaceShell active="Projects"><main className="project-workspace"><div className="project-topline"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span><strong>New project</strong></div><div className="project-top-actions"><span className="autosave-label"><span className="autosave-dot"/>{saved?'Draft saved':'All changes saved'}</span><button className="button button-quiet" onClick={saveDraft}>Save draft</button></div></div>
    <div className="project-stepper">{[['01','Understand'],['02','Review & refine'],['03','Finalize specification'],['04','Find developers']].map(([n,label],i)=><div className={`step-item ${i===activeStep?'step-current':''} ${i<activeStep?'step-complete':''}`} key={n}><span className="step-number">{i===0?<Sparkles size={14}/>:n}</span><span>{label}</span>{i<3&&<span className="step-line"/>}</div>)}</div>
    <Reveal className="bot-page-heading"><div><span className="section-kicker"><span className="kicker-square"/> REQUIREMENTS WORKSPACE</span><h1>Let&apos;s build your project together</h1><p>Choose a scripted project demo, watch its brief fill in, then review the specification and developer matches.</p></div><button className="icon-button" aria-label="Help" onClick={()=>setShowHelp(true)}><CircleHelp size={17}/></button></Reveal>
    <div className="bot-layout" ref={workspaceRef} style={{'--conversation-share':`${conversationWidth}fr`,'--brief-share':`${100-conversationWidth}fr`} as CSSProperties}><section className="conversation-panel"><div className="conversation-heading"><div className="bot-icon"><Sparkles size={16}/></div><div><h2>Project conversation</h2><span><i/> Guided script · no LLM connected</span></div><button className="conversation-more" type="button" aria-label="Conversation options" aria-expanded={conversationMenu} onClick={()=>setConversationMenu(open=>!open)}>•••</button>{conversationMenu&&<div className="conversation-more-menu"><button type="button" onClick={copyTranscript}>Copy conversation</button><button type="button" onClick={resetConversation}>Reset to sample conversation</button></div>}</div><div className="prompt-types demo-project-picker"><span>CHOOSE A PROJECT DEMO</span><div className="demo-project-options" role="group" aria-label="Choose a scripted project demo">{demoProjectOptions.map(option=><button type="button" key={option.id} className={demoProjectId===option.id?'demo-project-option demo-project-option-active':'demo-project-option'} aria-pressed={demoProjectId===option.id} disabled={isDemoPlaying} onClick={()=>selectDemoProject(option.id as DemoProjectId)}>{option.title}</button>)}</div><button type="button" className="demo-run-button" onClick={runDemo} disabled={isDemoPlaying} aria-live="polite"><Sparkles size={12}/>{isDemoPlaying?'Playing the guided demo…':demoStep===activeDemo.suggestedAnswers.length?'Replay demo':'Run full demo'}<ArrowRight size={12}/></button></div><div className="transcript" ref={transcriptRef} aria-live={isDemoPlaying?'off':'polite'}>{messages.map((message,index)=><div className={`conversation-message ${message.role==='user'?'message-from-user':''}`} key={`${index}-${message.time}`}><span className={message.role==='assistant'?'message-avatar':'message-avatar message-user-avatar'}>{message.role==='assistant'?<Sparkles size={14}/>: 'A'}</span><div className="message-body"><div className="message-meta"><strong>{message.role==='assistant'?'FORGE DEMO':'You'}</strong><time>{message.time}</time></div><p className={typingMessageIndex===index?'message-streaming':''}>{message.text}</p>{message.role==='assistant'&&index===messages.length-1&&demoStep<activeDemo.suggestedAnswers.length&&<div className="suggested-answers">{activeDemo.suggestedAnswers[demoStep].map(answer=><button type="button" onClick={()=>send(answer)} key={answer} disabled={isDemoPlaying}>{answer}<ChevronRight size={12}/></button>)}</div>}</div></div>)}{isAssistantTyping&&<div className="assistant-typing-indicator" role="status" aria-label="FORGE is typing a reply"><span/><span/><span/><small>FORGE is typing</small></div>}</div><form className="message-composer" onSubmit={submit}><textarea aria-label="Write a message" value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={enterToSubmit} placeholder={isDemoPlaying?'Playing the scripted conversation…':'Share more about your idea…'} rows={2} readOnly={isDemoPlaying}/><div className="composer-bottom"><div><label className="attach-button" htmlFor="project-attachment"><Paperclip size={15}/> Attach file</label><input id="project-attachment" type="file" multiple className="sr-only" onChange={e=>setAttachments(current=>[...current,...Array.from(e.target.files??[]).map(f=>f.name)])} disabled={isDemoPlaying}/><span className="composer-hint">Enter to send · Shift + Enter for a new line</span></div><button className="send-button" type="submit" aria-label="Send message" disabled={!draft.trim()||isDemoPlaying}><Send size={15}/></button></div>{attachments.length>0&&<div className="attachment-chips">{attachments.map((a,i)=><span key={`${a}-${i}`}><FileText size={12}/>{a}<button type="button" aria-label={`Remove ${a}`} onClick={()=>setAttachments(items=>items.filter((_,j)=>j!==i))}><X size={11}/></button></span>)}</div>}</form><div className="conversation-foot"><ShieldCheck size={13}/> Your ideas stay yours. You control what goes into the final brief.</div></section><div className="panel-resizer" role="separator" aria-label="Resize conversation and project brief" aria-orientation="vertical" aria-valuemin={36} aria-valuemax={72} aria-valuenow={conversationWidth} aria-valuetext={`${conversationWidth}% conversation panel`} tabIndex={0} onPointerDown={event=>{resizing.current=true;event.currentTarget.setPointerCapture(event.pointerId)}} onPointerMove={updateDivider} onPointerUp={event=>{resizing.current=false;event.currentTarget.releasePointerCapture(event.pointerId)}} onKeyDown={handleDividerKey}/>
      <aside className="understanding-panel"><div className="understanding-panel-head"><div><span className="section-kicker"><span className="kicker-square"/> LIVE PROJECT BRIEF</span><h2>Project understanding</h2></div><button type="button" aria-label="Brief options" aria-expanded={briefMenu} onClick={()=>setBriefMenu(open=>!open)}>•••</button>{briefMenu&&<div className="brief-options-menu"><button type="button" onClick={copyBrief}>Copy brief summary</button><button type="button" onClick={()=>{setBrief(activeDemo.initialBrief);setDemoStep(0);setBriefMenu(false)}}>Reset sample brief</button></div>}</div><div className="understanding-progress"><div className="progress-copy"><strong>{completion}% <small>complete</small></strong><span>{completion<65?'Taking shape':'Good momentum'}</span></div><div className="understanding-progress-track"><i style={{width:`${completion}%`}}/></div><small>We&apos;ll confirm details with you before finalizing.</small></div><div className="brief-content"><div className="brief-section"><div className="brief-section-title"><h3>Project overview</h3><span className="status-partial"><i/> In progress</span></div><p>{demoProjectId==='shopify-storefront' ? activeProject.summary : `A workspace for ${brief.audience.toLowerCase()} to ${brief.features[0]?.toLowerCase() ?? 'find answers in documents'} and get grounded answers.`}</p></div><div className="brief-section"><div className="brief-section-title"><h3>Working title</h3><span className="status-recommended"><Sparkles size={10}/> Suggested</span></div><div className="brief-title-value">{activeProject.title}</div><small className="brief-muted">A sample title you can change in the conversation.</small></div><div className="brief-section"><div className="brief-section-title"><h3>Target users</h3><span className={brief.audienceConfirmed?'status-confirmed':'status-partial'}>{brief.audienceConfirmed?<><Check size={10}/> Confirmed</>:<><i/> Partially defined</>}</span></div><div className="brief-list-tags"><span>{brief.audience}</span></div></div><div className="brief-section"><div className="brief-section-title"><h3>Core features</h3><span className={demoStep===activeDemo.suggestedAnswers.length?'status-confirmed':'status-partial'}>{demoStep===activeDemo.suggestedAnswers.length?<><Check size={10}/> Ready to review</>:<><i/> Needs review</>}</span></div>{brief.features.map((feature,index)=><div className="brief-feature" key={feature}><span>{String(index+1).padStart(2,'0')}</span>{feature}</div>)}</div><div className="brief-section"><div className="brief-section-title"><h3>Technical preferences</h3><span className={brief.platform!=='Not specified'||brief.stack.length?'status-confirmed':'status-unknown'}>{brief.platform!=='Not specified'||brief.stack.length?<><Check size={10}/> Captured</>:'To be confirmed'}</span></div>{brief.platform!=='Not specified'||brief.stack.length?<div className="brief-list-tags">{brief.platform!=='Not specified'&&<span>{brief.platform}</span>}{brief.stack.map(item=><span key={item}>{item}</span>)}</div>:<div className="brief-unknown"><span>We&apos;ll explore what fits your needs.</span><button type="button" onClick={()=>send('I prefer a web application that works in the browser.')}>Add a preference <Plus size={12}/></button></div>}</div><div className="brief-section"><div className="brief-section-title"><h3>Budget &amp; timeline</h3><span className="status-unknown">Needs validation</span></div><p className="brief-muted"><strong>Budget:</strong> {brief.budget}</p><p className="brief-muted"><strong>Timeline:</strong> {brief.timeline}</p></div><div className="brief-signal-groups"><div><h3><span className="signal-dot signal-confirmed"/> Confirmed from you</h3><ul>{brief.confirmed.map(item=><li key={item}>{item}</li>)}</ul></div><div><h3><span className="signal-dot signal-assumption"/> Assumptions to review</h3><ul>{brief.assumptions.map(item=><li key={item}>{item}</li>)}</ul></div><div><h3><span className="signal-dot signal-recommendation"/> Recommendations</h3><ul>{brief.recommendations.map(item=><li key={item}>{item}</li>)}</ul></div></div><div className="open-questions"><div><CircleHelp size={15}/><strong>Open questions</strong><span>{brief.openQuestions.length}</span></div>{brief.openQuestions.length?<ul>{brief.openQuestions.map(question=><li key={question}>{question}</li>)}</ul>:<p className="brief-muted">No open questions remain in this draft.</p>}<button type="button" onClick={()=>send(brief.openQuestions[0] ?? 'I would like to discuss the open questions in the brief.')}>Answer a question <ArrowRight size={12}/></button></div></div><div className="brief-confirmation"><span><Check size={14}/></span><p><strong>You&apos;re in control.</strong> We&apos;ll create a detailed specification when you&apos;re ready.</p></div><div className="understanding-actions"><button className="button button-outline" onClick={saveDraft}>Save draft</button><Link className="button button-blue" href={`/projects/${demoProjectId}/specification`} onClick={saveDraft}>Review specification <ArrowRight size={14}/></Link></div><div className="prototype-note">Demo conversation is scripted locally. No AI model is connected.</div></aside></div>
  </main>{showHelp&&<Modal title="How this workspace works" onClose={()=>setShowHelp(false)}><div className="match-info-dialog"><p>Share the outcome you want, who needs it, and any constraints you already know.</p><ul><li>Suggested details stay labeled as assumptions or recommendations.</li><li>Your confirmed requirements update the brief as you chat.</li><li>Use the divider between conversation and brief to adjust panel widths.</li></ul><small>This project walkthrough uses fixed scripted responses and makes no LLM or external AI requests.</small></div></Modal>}</WorkspaceShell>
}
