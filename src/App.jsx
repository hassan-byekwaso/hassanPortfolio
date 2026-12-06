import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, Download, ExternalLink, Mail,
  Menu, Moon, Sun, X, MapPin, Code2, Palette, Languages,
  MonitorSmartphone, Send, MessageCircle, ArrowUp,
  BriefcaseBusiness, CheckCircle2, Wrench,
} from 'lucide-react'
import SectionHeading from './components/SectionHeading'
import { siteConfig } from './data/siteConfig'
import { skillGroups, projects, services } from './data/portfolioData'
import { submitContactMessage } from './services/contactService'

const navItems = [
  ['Home', 'home'], ['About', 'about'], ['Skills', 'skills'],
  ['Projects', 'projects'], ['Services', 'services'],
  ...(siteConfig.cvUrl ? [['Resume', 'resume']] : []),
  ['Contact', 'contact'],
]

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')
  const [menuOpen, setMenuOpen] = useState(false)
  const [projectFilter, setProjectFilter] = useState('All')
  const [form, setForm] = useState({ name: '', email: '', subject: '', service: '', message: '' })
  const [formStatus, setFormStatus] = useState({ state: 'idle', message: '' })
  const idempotencyRef = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('revealed'))
    }, { threshold: 0.12 })
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  const navigateTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const submitForm = async (event) => {
    event.preventDefault()
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    if (!form.name.trim() || !emailValid || !form.subject.trim() || !form.message.trim()) {
      setFormStatus({ state: 'error', message: 'Please complete the required fields with a valid email address.' })
      return
    }

    setFormStatus({ state: 'loading', message: 'Sending your enquiry...' })
    try {
      const payload = { ...form }
      const signature = JSON.stringify(payload)
      if (idempotencyRef.current?.signature !== signature) {
        idempotencyRef.current = { signature, key: crypto.randomUUID() }
      }
      const result = await submitContactMessage(payload, idempotencyRef.current.key)
      if (result.notification === 'processing') {
        setFormStatus({ state: 'error', message: result.message, saved: true })
        return
      }
      setFormStatus({ state: 'success', message: result.message || 'Your message was received.' })
      setForm({ name: '', email: '', subject: '', service: '', message: '' })
      idempotencyRef.current = null
    } catch (error) {
      setFormStatus({ state: 'error', message: error.message || 'Unable to send your enquiry. Please try again.', saved: error.saved, retryable: error.retryable })
    }
  }

  const filters = ['All', ...new Set(projects.map((project) => project.category))]
  const visibleProjects = projectFilter === 'All'
    ? projects
    : projects.filter((project) => project.category === projectFilter)

  if (typeof window !== 'undefined' && window.location.pathname !== '/' && window.location.pathname !== '/index.html') {
    return (
      <main className="min-h-screen grid place-items-center px-6 text-center">
        <div>
          <p className="section-eyebrow">404</p>
          <h1 className="mt-3 text-4xl font-bold">Page not found</h1>
          <p className="mt-4 muted-text">The page you requested does not exist.</p>
          <a className="button primary mt-6" href="/">Return home</a>
        </div>
      </main>
    )
  }

  return (
    <div className="site-shell">
      <header className="navbar">
        <div className="container nav-inner">
          <button className="brand" onClick={() => navigateTo('home')} aria-label="Go to homepage">
            <span className="brand-mark">HB</span>
            <span>Hassan <strong>Byekwaso</strong></span>
          </button>
          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map(([label, id]) => <button key={id} onClick={() => navigateTo(id)}>{label}</button>)}
          </nav>
          <div className="nav-actions">
            <button className="icon-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button className="icon-button menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Toggle navigation menu">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation">{navItems.map(([label, id]) => <button key={id} onClick={() => navigateTo(id)}>{label}</button>)}</nav>}
      </header>

      <main>
        <section id="home" className="hero-section section-pad">
          <div className="container hero-grid">
            <div className="hero-copy reveal">
              <p className="hero-kicker">{siteConfig.brand}</p>
              <h1>{siteConfig.name}</h1>
              <p className="hero-description">I’m a qualified web designer and developer focused on websites and online applications. I also offer French-English translation and interpretation, graphic design, digital marketing, and ICT support.</p>
              <div className="hero-actions">
                <button className="button primary" onClick={() => navigateTo('projects')}>View Selected Work <ArrowRight size={17} /></button>
                <button className="button secondary" onClick={() => navigateTo('contact')}>Discuss a Project</button>
              </div>
              <div className="social-row" aria-label="Contact links">
                {siteConfig.social.github && <a href={siteConfig.social.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Code2 size={18} /></a>}
                {siteConfig.social.linkedin && <a href={siteConfig.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><BriefcaseBusiness size={18} /></a>}
                {siteConfig.social.twitter && <a href={siteConfig.social.twitter} target="_blank" rel="noreferrer" aria-label="X"><ExternalLink size={18} /></a>}
                <a href={`mailto:${siteConfig.email}`} aria-label="Email"><Mail size={18} /></a>
              </div>
            </div>
            <div className="portrait-wrap reveal">
              <div className="portrait-frame">
                {siteConfig.profileImage
                  ? <img className="portrait-photo" src={siteConfig.profileImage} alt={siteConfig.name} />
                  : <div className="portrait-monogram" role="img" aria-label={`${siteConfig.name} monogram`}><span>HB</span></div>}
              </div>
              <div className="floating-badge badge-one"><Code2 size={18} /><span>Web Development</span></div>
              <div className="floating-badge badge-two"><Palette size={18} /><span>Web Design</span></div>
            </div>
          </div>
        </section>

        <section id="about" className="section-pad">
          <div className="container about-grid reveal">
            <div className="about-visual">
              <div className="about-monogram">HB</div>
              {siteConfig.location && <div className="location-chip"><MapPin size={16} /> {siteConfig.location}</div>}
            </div>
            <div>
              <SectionHeading eyebrow="About" title="Web design and development, with digital services to match" />
              <p className="mt-6 muted-text leading-7">I am a qualified web designer and developer working across websites and online applications. My services also include French-English translation and interpretation, graphic design, digital marketing, and ICT support.</p>
              <div className="timeline">
                <div><span><MonitorSmartphone size={18} /></span><div><strong>Web</strong><p>Website design, development, and online applications</p></div></div>
                <div><span><Languages size={18} /></span><div><strong>Language</strong><p>French-English translation and interpretation</p></div></div>
                <div><span><Palette size={18} /></span><div><strong>Digital services</strong><p>Graphic design, digital marketing, and ICT support</p></div></div>
              </div>
              <button className="button secondary mt-6" onClick={() => navigateTo('contact')}>Discuss a Project <ArrowRight size={17} /></button>
            </div>
          </div>
        </section>

        <section id="skills" className="section-pad surface-section">
          <div className="container">
            <SectionHeading align="center" eyebrow="Skills" title="Web, language, and digital services" description="Web design and development sit at the centre, supported by language, creative, marketing, and ICT services." />
            <div className="skills-grid reveal">
              {skillGroups.map((group, index) => (
                <article className="skill-card" key={group.title}>
                  <div className="skill-icon">{[<MonitorSmartphone />, <Languages />, <Palette />, <Wrench />][index]}</div>
                  <h3>{group.title}</h3>
                  <div className="skill-tags">{group.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="projects" className="section-pad">
          <div className="container">
            <div className="section-toolbar reveal">
              <SectionHeading eyebrow="Project Concepts" title="Ideas across digital domains" description="These concepts describe project scope only. No client results, live links, or repository links are claimed." />
              <div className="filters" aria-label="Filter projects">
                {filters.map((filter) => <button className={projectFilter === filter ? 'active' : ''} key={filter} onClick={() => setProjectFilter(filter)}>{filter}</button>)}
              </div>
            </div>
            <div className="projects-grid reveal">
              {visibleProjects.map((project) => (
                <article className="project-card" key={project.title}>
                  <div className={`project-preview accent-${project.accent}`}>
                    <span className="project-preview-title">{project.title}</span>
                    <span className="status-label">Concept</span>
                  </div>
                  <div className="project-body">
                    <p className="project-category">{project.category}</p>
                    <h3>{project.title}</h3>
                    <p className="muted-text">{project.description}</p>
                    {(project.liveUrl || project.repositoryUrl) && <div className="project-actions">
                      {project.liveUrl && <a className="text-link" href={project.liveUrl} target="_blank" rel="noreferrer">Live project <ExternalLink size={15} /></a>}
                      {project.repositoryUrl && <a className="text-link" href={project.repositoryUrl} target="_blank" rel="noreferrer"><Code2 size={15} /> Repository</a>}
                    </div>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="section-pad surface-section">
          <div className="container">
            <SectionHeading align="center" eyebrow="Services" title="How I can help" description="Straightforward digital services tailored to clear requirements and practical outcomes." />
            <div className="services-grid reveal">
              {services.map((service, index) => {
                const icons = [MonitorSmartphone, Code2, Languages, Palette, BriefcaseBusiness, Wrench]
                const Icon = icons[index]
                return <article className="service-card" key={service.title}><div className="service-icon"><Icon size={22} /></div><h3>{service.title}</h3><p>{service.description}</p><div className="benefit"><CheckCircle2 size={16} /><span>{service.benefits}</span></div><button className="text-link" onClick={() => navigateTo('contact')}>Ask about this service <ArrowRight size={15} /></button></article>
              })}
            </div>
          </div>
        </section>

        {siteConfig.cvUrl && <section id="resume" className="section-pad">
          <div className="container resume-panel reveal">
            <div><p className="section-eyebrow">Resume / CV</p><h2 className="mt-3 text-3xl font-bold">Professional background</h2></div>
            <div className="resume-actions"><a className="button primary" href={siteConfig.cvUrl} download><Download size={17} /> Download CV</a><a className="button secondary" href={siteConfig.cvUrl} target="_blank" rel="noreferrer">View CV <ExternalLink size={17} /></a></div>
          </div>
        </section>}

        <section id="contact" className="section-pad surface-section">
          <div className="container contact-grid">
            <div className="reveal"><SectionHeading eyebrow="Contact" title="Discuss a project or service" description="Send a short brief about your website, application, language, design, marketing, or ICT requirements." /><div className="contact-options"><a href={`mailto:${siteConfig.email}`}><span><Mail size={18} /></span><div><small>Email</small><strong>{siteConfig.email}</strong></div></a>{siteConfig.whatsapp && <a href={siteConfig.whatsapp} target="_blank" rel="noreferrer"><span><MessageCircle size={18} /></span><div><small>WhatsApp</small><strong>Start a conversation</strong></div></a>}</div></div>
            <form className="contact-form reveal" onSubmit={submitForm} noValidate>
              <div className="form-row"><label>Full Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" required /></label><label>Email Address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required /></label></div>
              <div className="form-row"><label>Subject<input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Project enquiry" required /></label><label>Service Required<select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}><option value="">Select a service</option>{services.map((service) => <option key={service.title}>{service.title}</option>)}</select></label></div>
              <label>Message<textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell me about your project..." rows="5" required /></label>
              {formStatus.state !== 'idle' && <div className={`form-status ${formStatus.state}`} role="status">{formStatus.message}</div>}
              <button className="button primary submit-button" type="submit" disabled={formStatus.state === 'loading'}>{formStatus.state === 'loading' ? 'Preparing...' : 'Submit Message'} <Send size={17} /></button>
            </form>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-grid"><div><div className="brand footer-brand"><span className="brand-mark">HB</span><span>{siteConfig.name}</span></div><p>{siteConfig.brand} · Web design, development, and digital services.</p></div><div><strong>Navigation</strong>{navItems.slice(0, 4).map(([label, id]) => <button key={id} onClick={() => navigateTo(id)}>{label}</button>)}</div><div><strong>Services</strong>{services.map((service) => <button key={service.title} onClick={() => navigateTo('services')}>{service.title}</button>)}</div><div><strong>Connect</strong>{siteConfig.social.github && <a href={siteConfig.social.github} target="_blank" rel="noreferrer">GitHub</a>}{siteConfig.social.linkedin && <a href={siteConfig.social.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}{siteConfig.social.twitter && <a href={siteConfig.social.twitter} target="_blank" rel="noreferrer">X</a>}<a href={`mailto:${siteConfig.email}`}>Email</a></div></div>
        <div className="container footer-bottom"><p>© {new Date().getFullYear()} Hassan Byekwaso. All rights reserved.</p><button className="icon-button" onClick={() => navigateTo('home')} aria-label="Back to top"><ArrowUp size={18} /></button></div>
      </footer>
    </div>
  )
}

export default App
