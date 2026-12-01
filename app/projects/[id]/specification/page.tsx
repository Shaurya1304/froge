'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { use, useEffect, useState } from 'react'
import { ArrowDownToLine, ArrowRight, BadgeCheck, Check, ChevronDown, CircleHelp, Clock3, Download, FileJson, FileText, FileType2, Link2, MoreHorizontal, Pencil, Plus, Share2, Sparkles } from 'lucide-react'
import { project as aiDocumentProject } from '@/lib/mock-data'
import { Modal, WorkspaceShell } from '@/components/forge/shared'

const tabs = ['Overview','Requirements','Technical design','API specification','Database','UI/UX','Milestones','Acceptance criteria','Open questions','Change log']
const features = [
  { id:'F001', name:'Secure PDF upload and organization', description:'Users can upload PDF documents to a workspace, organize them into collections, and manage access permissions.', priority:'Must have' },
  { id:'F002', name:'Semantic document search', description:'Search across uploaded documents using natural language and receive relevant passages ranked by meaning.', priority:'Must have' },
  { id:'F003', name:'Answers with source citations', description:'Ask questions in context and receive concise answers with links to supporting document pages and passages.', priority:'Must have' },
]
const shopifyFeatures = [
  { id:'F001', name:'Product catalog with collections and filters', description:'Shoppers can browse curated collections and narrow products by useful attributes.', priority:'Must have' },
  { id:'F002', name:'Responsive product pages', description:'Product pages present images, variants, inventory, shipping, and returns clearly across devices.', priority:'Must have' },
  { id:'F003', name:'Secure checkout and order updates', description:'Shoppers can complete Shopify checkout and receive clear order confirmation and status.', priority:'Must have' },
]
const shopifyProject = {
  title: 'Shopify Storefront',
  type: 'E-commerce · Web storefront',
  summary: 'A branded Shopify storefront with curated collections, product search, and a secure checkout.',
  users: ['Online shoppers', 'Store administrators', 'Customer support'],
  features: shopifyFeatures.map(feature => feature.name),
  stack: ['Shopify', 'Next.js', 'TypeScript'],
  budget: '₹3,00,000 – ₹5,00,000',
  timeline: '8–12 weeks',
}
const shopifyProblem = 'Customers need a clear, trustworthy way to discover home goods, compare product options, and complete an online purchase. The storefront should keep product and inventory information aligned with Shopify.'
const shopifyGoal = 'Build a fast, mobile-friendly Shopify storefront with curated collections, useful product search, accessible product pages, and a secure checkout experience.'

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], {type})
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url; anchor.download = name; anchor.click()
  URL.revokeObjectURL(url)
}

export default function SpecificationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [guidedDemo, setGuidedDemo] = useState(false)
  const [pauseDemoAdvance, setPauseDemoAdvance] = useState(false)
  const activeProject = id === 'shopify-storefront' ? shopifyProject : aiDocumentProject
  const activeFeatures = id === 'shopify-storefront' ? shopifyFeatures : features
  const userRoleDescriptions = id === 'shopify-storefront'
    ? ['Browse collections, compare product variants, and place orders.', 'Manage products, inventory, and orders in Shopify.', 'Help shoppers with product, shipping, and order questions.']
    : ['Upload and query internal documents; manage team access.', 'Review source-backed answers and organize matter files.', 'Search research libraries and verify cited evidence.']
  const initialProblem = id === 'shopify-storefront' ? shopifyProblem : 'Teams spend too much time searching through large PDF libraries to find accurate, source-backed answers. Existing tools often return summaries without clear citations, making it difficult to verify information quickly.'
  const initialGoal = id === 'shopify-storefront' ? shopifyGoal : 'Build a secure, intuitive web application that helps teams upload, organize, and ask questions across their PDF documents with AI answers grounded in source citations.'
  const specDraftKey = `forge-spec-draft:${id}`
  const [activeTab, setActiveTab] = useState('Overview')
  const [finalized, setFinalized] = useState(false)
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [editedItems, setEditedItems] = useState<Record<string,string[]>>({})
  const [addedItems, setAddedItems] = useState<Record<string,string[]>>({})
  const [editingItem, setEditingItem] = useState<string|null>(null)
  const [draftItem, setDraftItem] = useState('')
  const [userRoles, setUserRoles] = useState(activeProject.users)
  const [editingUserRoles, setEditingUserRoles] = useState(false)
  const [draftUserRoles, setDraftUserRoles] = useState(activeProject.users.join('\n'))
  const [briefSnapshot, setBriefSnapshot] = useState<{confirmed:string[];features:string[];audience:string;audienceConfirmed?:boolean;platform:string;stack:string[];budget:string;timeline:string;openQuestions:string[]}|null>(null)
  const [problem, setProblem] = useState(initialProblem)
  const [goal, setGoal] = useState(initialGoal)
  const [draftProblem, setDraftProblem] = useState(problem)
  const [draftGoal, setDraftGoal] = useState(goal)
  const completeness = finalized ? 100 : 82
  const featureList = [...activeFeatures, ...(briefSnapshot?.features ?? []).filter(name=>!activeFeatures.some(feature=>feature.name.toLowerCase()===name.toLowerCase())).map((name,index)=>({id:`C${String(index+1).padStart(3,'0')}`,name,description:'Captured in discovery; confirm before delivery.',priority:'Needs confirmation'}))]
  const indicatedTimeline = briefSnapshot?.timeline && briefSnapshot.timeline !== 'Not discussed' ? briefSnapshot.timeline : activeProject.timeline
  const indicatedBudget = briefSnapshot?.budget && briefSnapshot.budget !== 'Not discussed' ? briefSnapshot.budget : activeProject.budget
  const saveDraft = () => { sessionStorage.setItem(specDraftKey, JSON.stringify({problem,goal,finalized,userRoles,editedItems,addedItems})); setSaved(true) }
  const saveSectionItem = (section:string,index:number,items:string[]) => { setEditedItems(current=>{const next=[...(current[section]??items)];next[index]=draftItem;return {...current,[section]:next}});setEditingItem(null);setSaved(false) }
  const addSectionItem = (section:string,items:string[]) => { const value='New item — add a detail';setAddedItems(current=>({...current,[section]:[...(current[section]??[]),value]}));setDraftItem(value);setEditingItem(`${section}-${items.length}`);setSaved(false) }
  const saveUserRoles = () => { const next=draftUserRoles.split('\n').map(role=>role.trim()).filter(Boolean);if(next.length)setUserRoles(next);setEditingUserRoles(false);setSaved(false) }
  useEffect(() => {
    setActiveTab('Overview')
    setFinalized(false)
    setEditing(false)
    setSaved(false)
    setEditedItems({})
    setAddedItems({})
    setEditingItem(null)
    setDraftItem('')
    setUserRoles(activeProject.users)
    setDraftUserRoles(activeProject.users.join('\n'))
    setProblem(initialProblem)
    setGoal(initialGoal)
    setDraftProblem(initialProblem)
    setDraftGoal(initialGoal)
    setBriefSnapshot(null)

    const source = sessionStorage.getItem('forge-project-draft')
    if (source) {
      try {
        const data = JSON.parse(source)
        const belongsToThisProject = data.demoProjectId === id || (!data.demoProjectId && id === 'ai-document-assistant')
        if (belongsToThisProject && data.brief) setBriefSnapshot(data.brief)
      } catch {
        sessionStorage.removeItem('forge-project-draft')
      }
    }

    const stored = sessionStorage.getItem(specDraftKey) ?? (id === 'ai-document-assistant' ? sessionStorage.getItem('forge-spec-draft') : null)
    if (!stored) return
    try {
      const data = JSON.parse(stored)
      setSaved(true)
      if (data.problem) setProblem(data.problem)
      if (data.goal) setGoal(data.goal)
      if (data.finalized) setFinalized(data.finalized)
      if (data.userRoles) setUserRoles(data.userRoles)
      if (data.editedItems) setEditedItems(data.editedItems)
      if (data.addedItems) setAddedItems(data.addedItems)
    } catch {
      sessionStorage.removeItem(specDraftKey)
    }
  }, [id])
  useEffect(() => {
    const isGuidedDemo = new URLSearchParams(window.location.search).get('demo') === '1'
    setGuidedDemo(isGuidedDemo)
    setPauseDemoAdvance(false)
  }, [id])
  useEffect(() => {
    if (!guidedDemo || pauseDemoAdvance) return
    const timeout = window.setTimeout(() => router.push(`/developers?project=${encodeURIComponent(id)}&demo=1`), 9000)
    return () => window.clearTimeout(timeout)
  }, [guidedDemo, id, pauseDemoAdvance, router])
  useEffect(()=>{if(!('IntersectionObserver'in window))return;const targets=document.querySelectorAll<HTMLElement>('.spec-document-content > .spec-section, .spec-aside > .spec-side-card');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('reveal-visible');entry.target.classList.remove('reveal-pending');observer.unobserve(entry.target)}}),{threshold:.1,rootMargin:'0px 0px -36px 0px'});targets.forEach(target=>{target.classList.add('reveal-pending');observer.observe(target)});return()=>observer.disconnect()},[activeTab])
  const exportDoc = (format: 'Markdown'|'JSON'|'YAML'|'PDF') => {
    if(format==='PDF'){window.print();return}
    const sectionEditsMarkdown=Object.entries(editedItems).map(([section,items])=>`### ${section}\n${items.map(item=>`- ${item}`).join('\n')}`).join('\n\n')
    const sectionAdditionsMarkdown=Object.entries(addedItems).map(([section,items])=>`### ${section} additions\n${items.map(item=>`- ${item}`).join('\n')}`).join('\n\n')
    const sectionEditsYaml=Object.entries(editedItems).map(([section,items])=>`  "${section}":\n${items.map(item=>`    - "${item.replaceAll('"',"'")}"`).join('\n')}`).join('\n')
    const sectionAdditionsYaml=Object.entries(addedItems).map(([section,items])=>`  "${section}":\n${items.map(item=>`    - "${item.replaceAll('"',"'")}"`).join('\n')}`).join('\n')
    if(format==='Markdown') downloadFile(`${id}-specification.md`, `# ${activeProject.title}\n\n## Project overview\n\n### Problem statement\n${problem}\n\n### Goals\n${goal}\n\n## Users & roles\n${userRoles.map(user=>`- ${user}`).join('\n')}\n\n## Core features\n${featureList.map(f=>`\n### ${f.id} — ${f.name}\n${f.description}\nPriority: ${f.priority}`).join('')}\n\n## Section edits\n${sectionEditsMarkdown}\n\n${sectionAdditionsMarkdown}\n`, 'text/markdown')
    if(format==='JSON') downloadFile(`${id}-specification.json`, JSON.stringify({title:activeProject.title, version:'1.2', status:finalized?'Final':'In review', problemStatement:problem, goals:goal, users:userRoles, targetAudience:briefSnapshot?.audience??null, features:featureList, proposedStack:briefSnapshot?.stack?.length?briefSnapshot.stack:activeProject.stack, timeline:indicatedTimeline, budget:indicatedBudget, sectionEdits:editedItems, sectionAdditions:addedItems},null,2), 'application/json')
    if(format==='YAML') downloadFile(`${id}-specification.yaml`, `title: "${activeProject.title}"\nversion: "1.2"\nstatus: "${finalized?'Final':'In review'}"\nproblem_statement: "${problem.replaceAll('"',"'")}"\ngoals: "${goal.replaceAll('"',"'")}"\nusers:\n${userRoles.map(u=>`  - "${u}"`).join('\n')}\ntarget_audience: "${briefSnapshot?.audience??'Not specified'}"\nfeatures:\n${featureList.map(f=>`  - id: "${f.id}"\n    name: "${f.name}"\n    priority: "${f.priority}"`).join('\n')}\ntechnologies:\n${(briefSnapshot?.stack?.length?briefSnapshot.stack:activeProject.stack).map(s=>`  - "${s}"`).join('\n')}\nsection_edits:\n${sectionEditsYaml}\nsection_additions:\n${sectionAdditionsYaml}\n`, 'text/yaml')
  }
  const contentForTab = () => {
    if(activeTab==='Overview') return <><section className="spec-section"><div className="spec-section-heading"><div><span className="spec-number">01</span><h2>Project overview</h2></div><button className="inline-edit" onClick={()=>{setDraftProblem(problem);setDraftGoal(goal);setEditing(!editing)}}><Pencil size={13}/>{editing?'Cancel':'Edit section'}</button></div><div className="spec-content-block"><h3>Problem statement</h3>{editing?<textarea className="spec-edit-area" value={draftProblem} onChange={e=>setDraftProblem(e.target.value)} aria-label="Edit problem statement"/>:<p>{problem}</p>}</div><div className="spec-content-block"><h3>Goals</h3>{editing?<textarea className="spec-edit-area" value={draftGoal} onChange={e=>setDraftGoal(e.target.value)} aria-label="Edit project goals"/>:<p>{goal}</p>}</div>{briefSnapshot&&<aside className="discovery-brief-note"><span>CAPTURED FROM PROJECT DISCOVERY</span><strong>Review before treating as a requirement</strong><p>Audience: {briefSnapshot.audience} · {briefSnapshot.audienceConfirmed?'confirmed':'needs confirmation'}</p><ul>{briefSnapshot.confirmed.map(item=><li key={item}>{item}</li>)}</ul><small>Open questions remain separate and unresolved; this snapshot does not represent a completed AI or client review.</small></aside>}<div className="metrics-row"><div><span>01</span><strong>{id === 'shopify-storefront' ? 'Increase product discovery' : 'Reduce time to find answers'}</strong><small>{id === 'shopify-storefront' ? 'Measure collection and product engagement' : 'Measure time-to-answer in user testing'}</small></div><div><span>02</span><strong>{id === 'shopify-storefront' ? 'Support checkout completion' : 'Increase answer confidence'}</strong><small>{id === 'shopify-storefront' ? 'Track successful checkout starts and handoffs' : 'Every response is traceable to a source'}</small></div><div><span>03</span><strong>{id === 'shopify-storefront' ? 'Keep catalog data current' : 'Keep documents secure'}</strong><small>{id === 'shopify-storefront' ? 'Shopify remains the source of product truth' : 'Workspace-level access controls'}</small></div></div>{editing&&<div className="edit-actions"><button className="button button-outline button-small" onClick={()=>setEditing(false)}>Cancel</button><button className="button button-blue button-small" onClick={()=>{setProblem(draftProblem);setGoal(draftGoal);setEditing(false);setSaved(false)}}><Check size={13}/> Save changes</button></div>}</section><section className="spec-section"><div className="spec-section-heading"><div><span className="spec-number">02</span><h2>Users &amp; roles</h2></div><button className="inline-edit" onClick={()=>{setDraftUserRoles(userRoles.join('\n'));setEditingUserRoles(true)}}><Pencil size={13}/> Edit section</button></div>{editingUserRoles&&<div className="spec-users-editor"><label htmlFor="spec-user-roles">One user group per line</label><textarea id="spec-user-roles" value={draftUserRoles} onChange={event=>setDraftUserRoles(event.target.value)}/><div><button className="button button-outline button-small" onClick={()=>setEditingUserRoles(false)}>Cancel</button><button className="button button-blue button-small" onClick={saveUserRoles}><Check size={13}/> Save roles</button></div></div>}<div className="user-role-grid">{userRoles.map((u,i)=><article key={`${u}-${i}`}><span className="role-index">U{String(i+1).padStart(2,'0')}</span><h3>{u}</h3><p>{userRoleDescriptions[i] ?? 'Define responsibilities and access needs for this user group.'}</p><span className="role-chip">{i===0?'Primary user':'Secondary user'}</span></article>)}</div></section><section className="spec-section"><div className="spec-section-heading"><div><span className="spec-number">03</span><h2>Core features</h2></div><button className="inline-edit" onClick={()=>setActiveTab('Requirements')}><Pencil size={13}/> Edit section</button></div><div className="feature-spec-list">{featureList.map(f=><article key={f.id}><span className="feature-id">{f.id}</span><div><h3>{f.name}</h3><p>{f.description}</p></div><span className="priority-chip">{f.priority}</span></article>)}</div><button className="add-spec-row" onClick={()=>setActiveTab('Requirements')}><Plus size={14}/> Add a requirement</button></section><section className="spec-section"><div className="spec-section-heading"><div><span className="spec-number">04</span><h2>Proposed technical design</h2></div><button className="inline-edit" onClick={()=>setActiveTab('Technical design')}><Pencil size={13}/> Edit section</button></div><p className="spec-muted-paragraph">{id === 'shopify-storefront' ? 'A commerce-first architecture with a responsive storefront, Shopify catalog APIs, and Shopify-managed checkout. Final choices should be confirmed during technical discovery.' : 'A practical web-first architecture with a typed application layer, secure document storage, and an evaluated retrieval pipeline. Final choices should be confirmed during technical discovery.'}</p><div className="tech-tags">{activeProject.stack.map(t=><span key={t}>{t}</span>)}</div><div className="proposal-note"><Sparkles size={14}/><span>Recommendation, not a confirmed implementation decision.</span></div></section></>
    const details: Record<string, {eyebrow:string;title:string;description:string;items:string[]}> = {
      'Requirements':{eyebrow:'FUNCTIONAL REQUIREMENTS',title:'What the product needs to do',description:'User-facing capabilities and their expected behavior. Priorities are provisional until confirmed.',items:featureList.map(f=>`${f.id} · ${f.name} — ${f.description}`)},
      'Technical design':{eyebrow:'SYSTEM ARCHITECTURE',title:'A proposed technical approach',description:'These are recommendations based on the current brief, not final implementation decisions.',items:['Web application: Next.js + TypeScript for a responsive workspace.','Document service: Python API for extraction, chunking, and retrieval orchestration.','Storage: encrypted object storage for uploaded PDFs; Postgres + vector extension for metadata and embeddings.','AI retrieval: hybrid search and source-grounded generation with an evaluation set.','Security: workspace-level authorization, signed upload/download URLs, audit-friendly access events.']},
      'API specification':{eyebrow:'HTTP API · DRAFT',title:'Core API resources',description:'Illustrative contract for discussion. Authentication and exact schemas require technical discovery.',items:['POST /v1/documents — Create a secure upload session.','GET /v1/documents — List documents visible in the active workspace.','POST /v1/search — Search documents with a natural-language query.','POST /v1/answers — Generate a source-grounded answer from selected documents.','DELETE /v1/documents/{documentId} — Remove a document and its indexed content.']},
      'Database':{eyebrow:'DATA MODEL · PROPOSED',title:'Core entities',description:'Initial logical model. Retention, tenancy, and access boundaries must be reviewed before implementation.',items:['Workspace — Organization boundary, membership, and settings.','User — Identity and workspace membership role.','Document — File metadata, storage reference, and processing state.','DocumentChunk — Extracted text, page reference, and search embedding.','Conversation — Questions and answer history scoped to a workspace.','Citation — Source document, page, and passage supporting an answer.']},
      'UI/UX':{eyebrow:'PRODUCT EXPERIENCE',title:'Primary screens and states',description:'The experience should make document provenance and processing state clear at every step.',items:['Workspace home — recent documents, collections, and useful entry points.','Document library — searchable list with status, owner, and access indicators.','Document detail — preview with linked pages and extracted metadata.','Ask workspace — conversation interface with citations alongside answers.','Upload flow — progress, validation, and clear recovery when processing fails.']},
      'Milestones':{eyebrow:'DELIVERY PLAN · ESTIMATE',title:'Suggested delivery milestones',description:'Indicative sequence for a first release. Estimate: 10–14 weeks, subject to discovery and final scope.',items:['M1 · Product discovery & clickable prototype — 1–2 weeks.','M2 · Workspace, identity, and secure uploads — 2–3 weeks.','M3 · PDF processing and searchable document library — 2–3 weeks.','M4 · Grounded Q&A, citations, and evaluation — 2–3 weeks.','M5 · QA, security review, and first release — 2–3 weeks.']},
      'Acceptance criteria':{eyebrow:'DEFINITION OF DONE',title:'First-release acceptance criteria',description:'Testable outcomes to review with the delivery team before work begins.',items:['A permitted user can upload a supported PDF and see processing status.','A user can search for a relevant concept without exact keyword matching.','Answers include source document and page references that open in context.','A user without workspace access cannot view documents or ask questions about them.','Errors are actionable and do not silently discard user input.','The experience works at common desktop and mobile viewport sizes.']},
      'Open questions':{eyebrow:'NEEDS CLIENT INPUT',title:'Questions to resolve before delivery',description:'These unknowns affect scope, data design, and estimates. They should not be treated as agreed requirements.',items:['Will this be an internal tool, customer-facing SaaS, or both?','What are the expected file sizes, formats, and document volumes?','Do workspaces need team roles, invitations, and SSO?','Which regions must store or process uploaded documents?','What is the target budget and desired first-release date?']},
      'Change log':{eyebrow:'SPECIFICATION HISTORY',title:'Recent changes',description:'A record of decisions made while shaping this project brief.',items:['v1.2 · Current draft — Added project goals and first-release features.','v1.1 · Requirements refined — Captured document search and citation needs.','v1.0 · Initial brief — Created from the discovery conversation.']},
    }
    if (id === 'shopify-storefront') {
      details['Technical design'] = { eyebrow: 'STOREFRONT ARCHITECTURE', title: 'A commerce-first storefront', description: 'Shopify stays the source of truth for products, inventory, and checkout while the storefront focuses on a clear shopping experience.', items: ['Frontend: Next.js + TypeScript for responsive collection and product pages.', 'Catalog: Shopify products, variants, and collections power browse and search.', 'Cart and checkout: preserve Shopify checkout and order confirmation flows.', 'Operations: keep inventory, fulfillment, and price updates managed in Shopify.', 'Quality: measure storefront performance and keyboard accessibility on mobile and desktop.'] }
      details['API specification'] = { eyebrow: 'SHOPIFY STOREFRONT API · DRAFT', title: 'Storefront data operations', description: 'Illustrative integration points for discussion. Exact Storefront API schemas require implementation discovery.', items: ['GET /api/storefront/products — List products with pagination and filters.', 'GET /api/storefront/collections/{handle} — Load a curated product collection.', 'GET /api/storefront/products/{handle} — Load product details and available variants.', 'POST /api/cart/lines — Add or update a Shopify cart line.', 'POST /api/checkout — Create or retrieve the Shopify checkout destination.'] }
      details['Database'] = { eyebrow: 'COMMERCE DATA · SOURCE OF TRUTH', title: 'Keep catalog data in Shopify', description: 'The storefront should avoid maintaining a second source of truth for products and orders.', items: ['Product — Shopify product id, handle, description, and status.', 'Variant — Shopify variant id, price, options, and inventory signal.', 'Collection — Curated product membership and storefront ordering.', 'Cart — Shopify cart id and line items for the active shopping session.', 'Order — Shopify order reference and customer-facing confirmation state.'] }
      details['UI/UX'] = { eyebrow: 'SHOPPING EXPERIENCE', title: 'A clear path from browse to checkout', description: 'The storefront should make product details, fulfillment expectations, and next steps easy to understand.', items: ['Home — brand story, featured collections, and seasonal entry points.', 'Collection — product cards with useful sorting and filtering controls.', 'Product detail — images, options, availability, shipping, and returns.', 'Cart — editable quantities, order estimate, and a clear checkout action.', 'Confirmation — Shopify checkout handoff and order status instructions.'] }
      details['Milestones'] = { eyebrow: 'DELIVERY PLAN · ESTIMATE', title: 'Suggested storefront milestones', description: 'An illustrative 8–12 week plan, subject to product catalog scope and final checkout requirements.', items: ['M1 · Commerce discovery and visual direction — 1–2 weeks.', 'M2 · Shopify catalog and storefront foundation — 2–3 weeks.', 'M3 · Collections, product pages, and search — 2–3 weeks.', 'M4 · Cart, checkout handoff, and order confirmation — 2 weeks.', 'M5 · Accessibility, performance, QA, and launch — 1–2 weeks.'] }
      details['Acceptance criteria'] = { eyebrow: 'DEFINITION OF DONE', title: 'First-release shopping outcomes', description: 'Review these testable outcomes with the store team before implementation.', items: ['A shopper can browse collections and open product details.', 'Product search and filters return products from the Shopify catalog.', 'Variants, pricing, and availability are shown clearly.', 'A shopper can update the cart and complete Shopify checkout.', 'The experience works with keyboard navigation and common mobile widths.'] }
      details['Open questions'] = { eyebrow: 'NEEDS CLIENT INPUT', title: 'Commerce decisions to confirm', description: 'These decisions affect checkout, catalog setup, and launch scope.', items: ['Is the storefront headless Next.js or a customized Shopify theme?', 'Which product collections and variants launch first?', 'Which countries, currencies, taxes, and shipping regions are in scope?', 'Are existing Shopify products and brand assets ready?', 'What analytics and marketing tools should be connected?'] }
      details['Change log'] = { eyebrow: 'SPECIFICATION HISTORY', title: 'Recent changes', description: 'A record of decisions made while shaping this sample storefront brief.', items: ['v1.0 · Guided demo — Captured audience, product discovery, stack, and launch estimate.'] }
    }
    const info=details[activeTab]
    const tabItems=[...info.items,...(addedItems[activeTab]??[])]
    return <section className="spec-section alternate-spec"><span className="section-kicker"><span className="kicker-square"/> {info.eyebrow}</span><h2>{info.title}</h2><p>{info.description}</p><div className="alternate-items">{tabItems.map((item,i)=>{const key=`${activeTab}-${i}`;const value=editedItems[activeTab]?.[i]??item;const isEditing=editingItem===key;return <article key={key}><span>{String(i+1).padStart(2,'0')}</span>{isEditing?<textarea className="alternate-item-editor" aria-label={`Edit ${activeTab} item ${i+1}`} value={draftItem} onChange={event=>setDraftItem(event.target.value)}/>:<p>{value}</p>}<button aria-label={isEditing?`Save ${activeTab} item ${i+1}`:`Edit ${activeTab} item ${i+1}`} onClick={()=>isEditing?saveSectionItem(activeTab,i,tabItems):(setDraftItem(value),setEditingItem(key))}>{isEditing?<Check size={13}/>:<Pencil size={13}/>}</button></article>})}</div><button className="add-spec-row" onClick={()=>addSectionItem(activeTab,tabItems)}><Plus size={14}/> Add to {activeTab.toLowerCase()}</button></section>
  }
  return <WorkspaceShell active="Projects"><main className="spec-page"><div className="spec-topbar"><div className="breadcrumbs"><Link href="/projects">Projects</Link><span>/</span><Link href={`/projects/${id}/specification`}>{activeProject.title}</Link><span>/</span><strong>Specification</strong></div><div className="spec-top-actions"><span className="prototype-note prototype-note-compact">Sample draft · no live AI generation</span><span className={`spec-status ${finalized?'spec-status-final':''}`}><i/>{finalized?'Final':'In review'} · v1.2</span><button className="icon-button" aria-label="More options" onClick={()=>setShowShare(true)}><MoreHorizontal size={17}/></button></div></div><header className="spec-header"><div><span className="section-kicker"><span className="kicker-square"/> PROJECT SPECIFICATION</span><h1>{activeProject.title}</h1><p>{activeProject.summary}</p><div className="spec-meta"><span><FileText size={13}/> Version 1.2</span><span><Clock3 size={13}/> Sample brief</span><span><BadgeCheck size={13}/> Sample draft · review required</span></div></div><div className="spec-header-actions"><button className="button button-outline" onClick={saveDraft}><Check size={14}/> Save draft</button><button className="button button-outline" onClick={()=>setShowShare(true)}><Share2 size={14}/> Share</button><button className="button button-outline" onClick={()=>exportDoc('Markdown')}><ArrowDownToLine size={14}/> Export</button><Link className="button button-blue" href={`/developers?project=${id}`}>Find developers <ArrowRight size={14}/></Link></div></header>{guidedDemo&&<div className="demo-handoff" role="status"><div className="demo-handoff-copy"><span><Sparkles size={15}/></span><div><strong>Project brief complete</strong><small>Next, see the developer matches selected for this project.</small></div></div><div className="demo-handoff-actions"><button type="button" className="button button-quiet" onClick={()=>{setGuidedDemo(false);setPauseDemoAdvance(true);router.replace(`/projects/${id}/specification`)}}>Stay on specification</button><button type="button" className="button button-blue" onClick={()=>router.push(`/developers?project=${encodeURIComponent(id)}&demo=1`)}>Continue to matches <ArrowRight size={14}/></button></div></div>}
    <div className="spec-workspace"><div className="spec-document"><nav className="spec-tabs" aria-label="Specification sections">{tabs.map(t=><button key={t} className={activeTab===t?'spec-tab-active':''} onClick={()=>setActiveTab(t)}>{t}</button>)}</nav><div className="spec-document-content"><div className="spec-doc-title"><div><span>{activeProject.title.toUpperCase()}</span><h2>{activeTab==='Overview'?'Overview':activeTab}</h2></div><button className="icon-button" aria-label="Copy section link" onClick={()=>navigator.clipboard?.writeText(window.location.href)}><Link2 size={15}/></button></div>{contentForTab()}<div className="spec-document-footer"><span>FORGE · PROJECT SPECIFICATION · INTERNAL DRAFT</span><span>PAGE {tabs.indexOf(activeTab)+1} OF {tabs.length}</span></div></div></div>
    <aside className="spec-aside"><section className="spec-side-card status-card"><div className="side-card-title"><h2>Specification status</h2><CircleHelp size={14}/></div><div className="spec-progress-row"><div className="spec-progress-ring" style={{'--progress':`${completeness}%`} as React.CSSProperties}><span>{completeness}<small>%</small></span></div><div><strong>{finalized?'Ready to share':'Taking shape'}</strong><small>{finalized?'Core sections confirmed':'A few details need a decision'}</small></div></div><div className="spec-checklist">{[['Core information',true],['Requirements',true],['Technical design',false],['Milestones',false],['Acceptance criteria',true],['Open questions',false]].map(([x,done])=><div key={String(x)}><span className={done?'check-done':'check-pending'}>{done?<Check size={10}/>:''}</span>{x}<small>{done?'Complete':'Review'}</small></div>)}</div><button className={`button ${finalized?'button-outline':'button-blue'} button-full`} onClick={()=>{setFinalized(!finalized);setSaved(false)}}>{finalized?'Reopen specification':'Mark as final'} <Check size={14}/></button><button className="ai-edit-link" onClick={()=>setShowShare(true)}><Sparkles size={13}/> Review open questions</button></section><section className="spec-side-card"><div className="side-card-title"><h2>Project details</h2><button aria-label="Edit project details" onClick={()=>setActiveTab('Milestones')}><Pencil size={13}/></button></div><div className="project-details-list"><div><span>Project type</span><strong>{activeProject.type}</strong></div><div><span>Estimated timeline</span><strong>{indicatedTimeline}</strong></div><div><span>Estimated budget</span><strong>{indicatedBudget}</strong></div><div><span>Complexity</span><strong><i className="complexity-dot"/> Medium–high</strong></div><div><span>Target launch</span><strong>To be confirmed</strong></div></div></section><section className="spec-side-card"><div className="side-card-title"><h2>Proposed tech stack</h2><button aria-label="Edit technology stack" onClick={()=>setActiveTab('Technical design')}><Pencil size={13}/></button></div><div className="tech-tags tech-tags-side">{activeProject.stack.map(t=><span key={t}>{t}</span>)}</div><button className="side-inline-link" onClick={()=>setActiveTab('Technical design')}>Review recommendations <ArrowRight size={12}/></button></section><section className="spec-side-card downloads-card"><h2>Download specification</h2>{([['PDF',FileType2],['Markdown',FileText],['JSON',FileJson],['YAML',FileText]] as const).map(([name,Icon])=><button key={name} onClick={()=>exportDoc(name)}><Icon size={14}/>{name}<Download size={12}/></button>)}<p>Exports reflect the current draft content.</p></section><div className="save-state"><span className="autosave-dot"/>{saved?'Draft saved to this session':'Unsaved edits stay in this tab'}</div></aside></div>
    {showShare&&<Modal title="Share or refine this specification" onClose={()=>setShowShare(false)}><div className="invite-form"><p>Choose what you would like to do with this draft.</p><button className="button button-outline button-full" onClick={()=>{navigator.clipboard?.writeText(window.location.href);setShowShare(false)}}><Link2 size={14}/> Copy share link</button><button className="button button-blue button-full" onClick={()=>{setShowShare(false);setActiveTab('Open questions')}}><Sparkles size={14}/> Review open questions</button><small>Sharing and AI editing are simulated in this prototype.</small></div></Modal>}
  </main></WorkspaceShell>
}
