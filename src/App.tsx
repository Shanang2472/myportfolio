import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import {
  ArrowUpRight, BriefcaseBusiness, ChevronLeft, ChevronRight, Code2, Database,
  Download,   ExternalLink, Layers3, MapPin, Menu,
  Mail, Moon, Phone, ServerCog, Sun, X, CheckCircle2, Building2, GraduationCap,
  ShoppingBag, ShieldCheck, Zap, Sparkles, Wrench, Maximize2
} from 'lucide-react'
import {
  siCss, siExpress, siGit, siGithub, siGooglegemini, siHtml5,
  siJavascript, siMistralai, siMysql, siNestjs, siNodedotjs, siNpm, siOllama,
  siPhp, siPostman, siReact, siSqlite, siTailwindcss, siTypescript, siVite,
  siXampp
} from 'simple-icons'
import type { SimpleIcon } from 'simple-icons'
import ekunsulta from './assets/e-kunsulta.PNG'
import findMyItemDashboard from './assets/findmyitem-dashboard.PNG'
import findMyItemFoundItems from './assets/findmyitem-found-items.PNG'
import findMyItemLostItems from './assets/findmyitem-lost-items.PNG'
import findMyItemQrScan from './assets/findmyitem-qr-scan.PNG'
import findMyItemReportFound from './assets/findmyitem-report-found.PNG'
import findMyItemReportLost from './assets/findmyitem-report-lost.PNG'
import findMyItemMyClaims from './assets/findmyitem-my-claims.PNG'
import findMyItemHonorRoll from './assets/findmyitem-honor-roll.PNG'
import findMyItemMyQr from './assets/findmyitem-my-qr.PNG'
import occhris from './assets/occhris.PNG'
import schoolEnrollment from './assets/school-enrollment.PNG'
import silangPos from './assets/silang-pos.PNG'
import universalScheduler from './assets/universal-scheduler.PNG'
import profileImage from './assets/profile-transparent.png'
import resumePortrait from './assets/resume-1x1.png'
import './App.css'

const ChristmasExperience = lazy(() => import('./ChristmasExperience'))

type Project = {
  name: string
  category: string
  description: string
  problem: string
  solution: string
  features: string[]
  technologies: string[]
  role: string
  status: 'Active development' | 'Completed concept' | 'In development'
  image: string
  previewImages?: string[]
  repositoryUrl?: string
}

const projects: Project[] = [
  { name: 'E-Kunsulta Guidance Counseling System', category: 'Education', description: 'An appointment platform for student counseling requests and counselor availability.', problem: 'Appointment requests and status updates need a consistent, accessible process.', solution: 'Create a web-based scheduling workflow for booking, approval, and monitoring.', features: ['Appointment booking', 'Counselor availability', 'Approval workflow', 'Rescheduling', 'Cancellation', 'Status monitoring'], technologies: ['PHP', 'MySQL', 'HTML', 'CSS', 'JavaScript'], role: 'Web development and database implementation', status: 'Completed concept', image: ekunsulta },
  { name: 'FindMyItem Lost and Found Portal', category: 'Government', description: 'A campus lost-and-found portal for reporting, locating, claiming, and recovering belongings.', problem: 'Lost items are difficult to record and match with their rightful owners.', solution: 'Centralize lost and found reports with location hotspots, QR stickers, claims, and recovery analytics.', features: ['Lost item reports', 'Found item registration', 'Claim management', 'QR stickers', 'Campus hotspot map', 'Recovery tracking'], technologies: ['React', 'TypeScript', 'Node.js', 'Database'], role: 'System design and full-stack development', status: 'In development', image: findMyItemDashboard, previewImages: [findMyItemDashboard, findMyItemLostItems, findMyItemFoundItems, findMyItemReportLost, findMyItemReportFound, findMyItemMyClaims, findMyItemQrScan, findMyItemHonorRoll, findMyItemMyQr] },
  { name: 'OCC HR Information System', category: 'Government', description: 'A human resources platform for employee records, attendance, contracts, leave, payroll, and performance.', problem: 'HR records and organizational analytics are commonly managed through separate processes.', solution: 'Bring core HR operations into role-based dashboards with reporting and document workflows.', features: ['Employee records', 'Contracts', 'Attendance', 'Leave management', 'Performance', 'Payroll'], technologies: ['React', 'TypeScript', 'Node.js', 'Database'], role: 'Full-stack development and system integration', status: 'In development', image: occhris },
  { name: 'School Enrollment and Scheduling System', category: 'Education', description: 'A school enrollment platform for students, grade levels, sections, teachers, and academic setup.', problem: 'Enrollment records and section capacity are difficult to manage across academic terms.', solution: 'Centralize the school year setup, student entry, sections, teaching loads, and enrollment operations.', features: ['Student enrollment', 'Grade levels', 'Sections', 'Teacher management', 'Teaching load', 'Enrollment reports'], technologies: ['React', 'TypeScript', 'PHP', 'Node.js', 'MySQL'], role: 'System analysis and full-stack development', status: 'In development', image: schoolEnrollment, repositoryUrl: 'https://github.com/Shanang2472/School-Enrollment-system-scheduler.git' },
  { name: 'Silang Mart POS and Inventory', category: 'Business', description: 'A retail and wholesale platform for POS transactions, inventory, warehouses, and logistics.', problem: 'Businesses need accurate stock records and a reliable transaction history.', solution: 'Combine point-of-sale workflows with inventory monitoring, procurement, and delivery operations.', features: ['POS transactions', 'Inventory monitoring', 'Wholesale pricing', 'Products', 'Warehouse', 'Dispatch tracking'], technologies: ['React', 'Node.js', 'MySQL'], role: 'Application development and database integration', status: 'In development', image: silangPos },
  { name: 'Universal AI Academic Scheduler', category: 'Education', description: 'A three-term academic scheduling system for rooms, faculty workloads, sections, and conflict detection.', problem: 'Academic schedules are complex and vulnerable to room, teacher, and time conflicts.', solution: 'Provide a data-driven scheduling grid with AI-guided evaluation and workload constraints.', features: ['Timetable generation', 'Room allocation', 'Teacher workloads', 'Conflict detection', 'Term calendars', 'AI copilot'], technologies: ['React', 'TypeScript', 'Node.js', 'AI Integration'], role: 'System design and application development', status: 'In development', image: universalScheduler },
]

const skills = [
  { title: 'Frontend', icon: Code2, items: ['React.js', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Vite', 'Responsive Web Design'] },
  { title: 'Backend', icon: ServerCog, items: ['PHP', 'Node.js', 'Express.js', 'NestJS', 'REST APIs', 'Authentication', 'Application Architecture'] },
  { title: 'Database', icon: Database, items: ['MySQL', 'SQLite', 'Relational Design', 'Database Modeling', 'Query Optimization', 'Data Management'] },
  { title: 'Tools', icon: Layers3, items: ['Git', 'GitHub', 'VS Code', 'XAMPP', 'Postman', 'npm'] },
  { title: 'AI & Integrations', icon: Zap, items: ['Gemini API', 'Ollama', 'Mistral', 'AI Chatbots', 'API Integration', 'Workflow Automation'] },
  { title: 'Systems', icon: ShieldCheck, items: ['System Analysis', 'Software Architecture', 'Role-Based Access', 'Business Automation', 'Software Testing', 'Deployment'] },
]

const technologyIcons: Record<string, SimpleIcon> = {
  'React.js': siReact,
  JavaScript: siJavascript,
  TypeScript: siTypescript,
  HTML5: siHtml5,
  CSS3: siCss,
  'Tailwind CSS': siTailwindcss,
  Vite: siVite,
  PHP: siPhp,
  'Node.js': siNodedotjs,
  'Express.js': siExpress,
  NestJS: siNestjs,
  MySQL: siMysql,
  SQLite: siSqlite,
  Git: siGit,
  GitHub: siGithub,
  XAMPP: siXampp,
  Postman: siPostman,
  npm: siNpm,
  'Gemini API': siGooglegemini,
  Ollama: siOllama,
  Mistral: siMistralai,
}

const experience = [
  ['2018', 'Technical Installation and Electronics', 'Television installation and repair, basic electronics, and technical troubleshooting.'],
  ['2019', 'Computer Hardware and Technical Support', 'Computer setup, hardware troubleshooting, and computer maintenance.'],
  ['2020', 'Technical Services and Maintenance', 'Air-conditioning installation, hardware setup, maintenance, and technical work.'],
  ['2021', 'Beginning of Software Development', 'Started developing small web applications and learning application support.'],
  ['2022', 'Freelance Software Development', 'Developed freelance projects and improved programming and database skills.'],
  ['2023', 'Client-Based Development', 'Worked on client web projects while continuing technical services.'],
  ['2024', 'Information Systems Development', 'Developed complex web applications and business-oriented systems.'],
  ['2025', 'Enterprise and Organizational Systems', 'Built LGU, school, POS, inventory, HRIS, and administrative platforms.'],
  ['2026', 'Continued Software Development', 'Focused on modular, scalable, and maintainable full-stack applications.'],
]

const services = [
  ['Custom Web Applications', 'Purpose-built web applications shaped around specific workflows and requirements.', Code2],
  ['Business Information Systems', 'Digital platforms for records, operations, reporting, and organizational processes.', BriefcaseBusiness],
  ['Enterprise Applications', 'Integrated solutions for institutions, government organizations, and businesses.', Building2],
  ['Database Development', 'Structured database design, implementation, optimization, and data management.', Database],
  ['POS and Inventory', 'Sales, inventory, product, transaction, and stock management applications.', ShoppingBag],
  ['School Management', 'Enrollment, student records, grading, scheduling, and academic systems.', GraduationCap],
  ['LGU and Administrative Systems', 'Digital tools for procurement, records, and administrative workflows.', Building2],
  ['API Integration', 'REST API development and integration across applications and services.', ServerCog],
  ['AI-Powered Features', 'Practical chatbot and AI integration for automated workflows.', Zap],
  ['Support and Maintenance', 'Troubleshooting, improvements, deployment assistance, and ongoing care.', ShieldCheck],
] as const

const getNextHoliday = (now: Date, month: number, day: number) => {
  const target = new Date(now.getFullYear(), month, day)
  if (target.getTime() <= now.getTime()) target.setFullYear(target.getFullYear() + 1)
  return target
}

function HolidayCountdown() {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(interval)
  }, [])

  const currentDate = new Date(now)
  const holidays = [
    { label: 'Pasko', month: 11, day: 25 },
    { label: 'Bagong Taon', month: 0, day: 1 },
  ]

  return (
    <section className="holiday-countdown" aria-labelledby="holiday-countdown-title">
      <div className="holiday-countdown-heading">
        <p className="eyebrow"><span /> THE HOLIDAY SEASON</p>
        <h2 id="holiday-countdown-title">Bilang na lang<span>...</span></h2>
        <p className="holiday-countdown-subtitle">Malapit na ang mga espesyal na araw</p>
      </div>
      <div className="holiday-countdown-cards">
        {holidays.map(({ label, month, day }) => {
          const target = getNextHoliday(currentDate, month, day)
          const totalSeconds = Math.max(0, Math.floor((target.getTime() - now) / 1000))
          const remainingDays = Math.floor(totalSeconds / 86400)
          const showFullCountdown = label === 'Bagong Taon'
          const units = [
            { label: 'araw', value: Math.floor(totalSeconds / 86400) },
            { label: 'oras', value: Math.floor((totalSeconds % 86400) / 3600) },
            { label: 'minuto', value: Math.floor((totalSeconds % 3600) / 60) },
            { label: 'segundo', value: totalSeconds % 60 },
          ]

          return (
            <div className={`holiday-countdown-card ${showFullCountdown ? 'is-new-year' : 'is-christmas'}`} key={label}>
              <div className="holiday-countdown-card-heading">
                <h3>{label}</h3>
                <span>{month === 11 ? 'DEC 25' : 'JAN 01'}</span>
              </div>
              {showFullCountdown ? (
                <div
                  className="holiday-countdown-units"
                  role="timer"
                  aria-label={`${label}: ${units.map(({ value, label: unit }) => `${value} ${unit}`).join(', ')}`}
                >
                  {units.map(({ label: unit, value }) => (
                    <div className="holiday-countdown-unit" key={unit} aria-hidden="true">
                      <span>{String(value).padStart(2, '0')}</span>
                      <small>{unit}</small>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="holiday-days-only"
                  role="timer"
                  aria-label={`${label}: ${remainingDays} araw`}
                >
                  <strong>{String(remainingDays).padStart(2, '0')}</strong>
                  <span>araw na lang</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const [filter, setFilter] = useState('All')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [modalPreviewIndex, setModalPreviewIndex] = useState(0)
  const [fullscreenProject, setFullscreenProject] = useState<Project | null>(null)
  const [fullscreenImageIndex, setFullscreenImageIndex] = useState(0)
  const [skillTab, setSkillTab] = useState(0)
  const [notice, setNotice] = useState('')

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActiveSection(visible.target.id)
    }, { threshold: [0.2, 0.45] })
    document.querySelectorAll('section[id]').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = selectedProject || fullscreenProject ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [selectedProject, fullscreenProject])

  useEffect(() => {
    if (!fullscreenProject) return

    const imageCount = fullscreenProject.previewImages?.length ?? 1
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFullscreenProject(null)
      if (event.key === 'ArrowRight') setFullscreenImageIndex(index => (index + 1) % imageCount)
      if (event.key === 'ArrowLeft') setFullscreenImageIndex(index => (index - 1 + imageCount) % imageCount)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [fullscreenProject])

  const openProject = (project: Project) => {
    setModalPreviewIndex(0)
    setSelectedProject(project)
  }

  const openProjectImage = (project: Project, index = 0) => {
    setFullscreenImageIndex(index)
    setFullscreenProject(project)
  }

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '')
    const email = String(formData.get('email') ?? '')
    const inquiry = String(formData.get('inquiry') ?? '')
    const message = String(formData.get('message') ?? '')
    const subject = encodeURIComponent(`${inquiry} — ${name}`)
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nInquiry: ${inquiry}\n\n${message}`)

    window.location.href = `mailto:steve.dlcrz08@gmail.com?subject=${subject}&body=${body}`
  }

  useEffect(() => {
    if (!selectedProject?.previewImages) return
    const interval = window.setInterval(() => {
      setModalPreviewIndex(current => (current + 1) % selectedProject.previewImages!.length)
    }, 4000)
    return () => window.clearInterval(interval)
  }, [selectedProject])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const navItems = ['Home', 'About', 'Skills', 'Experience', 'Projects', 'Services', 'Contact']
  const filters = ['All', 'Government', 'Education', 'Business']
  const filteredProjects = filter === 'All' ? projects : projects.filter(project => project.category === filter)
  const fullscreenImages = fullscreenProject?.previewImages ?? []

  return (
    <div className="app-shell">
      <div className="holiday-atmosphere" aria-hidden="true">
        <div className="holiday-lights">
          {Array.from({ length: 22 }, (_, index) => <span key={index} />)}
        </div>
        <div className="holiday-snow">
          {Array.from({ length: 28 }, (_, index) => (
            <span
              key={index}
              style={{
                left: `${(index * 37) % 100}%`,
                animationDelay: `-${(index * 1.7) % 18}s`,
                animationDuration: `${12 + (index % 9) * 1.8}s`,
                opacity: 0.25 + (index % 5) * 0.1,
                width: `${index % 7 === 0 ? 34 + (index % 3) * 5 : 12 + (index % 4) * 4}px`,
                height: `${index % 7 === 0 ? 34 + (index % 3) * 5 : 12 + (index % 4) * 4}px`,
              }}
            >
              <svg viewBox="0 0 100 100">
                {Array.from({ length: 6 }, (_, arm) => (
                  <g key={arm} transform={`rotate(${arm * 60} 50 50)`}>
                    <path d="M50 50V8 M50 20 39 9 M50 20 61 9 M50 32 43 25 M50 32 57 25" />
                  </g>
                ))}
              </svg>
            </span>
          ))}
        </div>
        <svg className="holiday-parol holiday-parol-one" viewBox="0 0 100 100">
          <path d="M50 3 59 35 87 15 68 43 98 50 68 57 87 85 59 65 50 97 41 65 13 85 32 57 2 50 32 43 13 15 41 35Z" />
          <path className="parol-inner-star" d="M50 30 55 44 70 50 55 56 50 71 45 56 30 50 45 44Z" />
          <circle className="parol-center" cx="50" cy="50" r="7" />
          <circle className="parol-jewel" cx="50" cy="14" r="2.5" />
          <circle className="parol-jewel" cx="81" cy="50" r="2.5" />
          <circle className="parol-jewel" cx="50" cy="86" r="2.5" />
          <circle className="parol-jewel" cx="19" cy="50" r="2.5" />
        </svg>
        <svg className="holiday-parol holiday-parol-two" viewBox="0 0 100 100">
          <path d="M50 3 59 35 87 15 68 43 98 50 68 57 87 85 59 65 50 97 41 65 13 85 32 57 2 50 32 43 13 15 41 35Z" />
          <path className="parol-inner-star" d="M50 30 55 44 70 50 55 56 50 71 45 56 30 50 45 44Z" />
          <circle className="parol-center" cx="50" cy="50" r="7" />
          <circle className="parol-jewel" cx="50" cy="14" r="2.5" />
          <circle className="parol-jewel" cx="81" cy="50" r="2.5" />
          <circle className="parol-jewel" cx="50" cy="86" r="2.5" />
          <circle className="parol-jewel" cx="19" cy="50" r="2.5" />
        </svg>
      </div>
      <Suspense fallback={null}>
        <ChristmasExperience background />
      </Suspense>
      <motion.div className="scroll-progress" style={{ scaleX }} />
      <header className="navbar">
        <motion.button
          className="brand"
          onClick={() => scrollTo('home')}
          aria-label="Go to home"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="brand-monogram">SDC</span>
          <span className="brand-name">Steve De La Cruz<small>FULL-STACK DEVELOPER</small></span>
        </motion.button>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(item => {
            const isActive = activeSection === item.toLowerCase()
            return (
              <button
                key={item}
                className={isActive ? 'active' : ''}
                onClick={() => scrollTo(item.toLowerCase())}
              >
                {isActive && (
                  <motion.span
                    layoutId="navPill"
                    className="nav-pill-bg"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>{item}</span>
              </button>
            )
          })}
        </nav>
        <div className="nav-actions">
          <motion.button
            className="icon-button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            whileHover={{ scale: 1.08, rotate: 15 }}
            whileTap={{ scale: 0.92 }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </motion.button>
          <motion.button
            className="nav-cta"
            onClick={() => scrollTo('projects')}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
          >
            View Work
          </motion.button>
          <motion.button
            className="icon-button menu-button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
            whileTap={{ scale: 0.92 }}
          >
            <Menu size={20} />
          </motion.button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div className="mobile-menu" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: 0.25 }}>
            <button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X /></button>
            {navItems.map(item => <button key={item} onClick={() => scrollTo(item.toLowerCase())}>{item}</button>)}
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <section id="home" className="hero-section">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              className="availability"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <span /> Available for opportunities
            </motion.div>
            <motion.p
              className="eyebrow"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
            >
              STEVE DE LA CRUZ · FULL-STACK DEVELOPER
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
            >
              Building digital solutions.<br /><span>Engineering better systems.</span>
            </motion.h1>
            <motion.p
              className="hero-description"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
            >
              I design and develop modern web applications and information systems that help organizations streamline operations, automate workflows, and manage information efficiently.
            </motion.p>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
            >
              <motion.button
                className="primary-button"
                onClick={() => scrollTo('projects')}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                Explore My Projects <ArrowUpRight size={17} />
              </motion.button>
              <motion.button
                className="secondary-button"
                onClick={() => scrollTo('experience')}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                View Experience
              </motion.button>
              <motion.button
                className="text-button"
                onClick={() => window.print()}
                whileHover={{ x: 3 }}
              >
                Download / Print Resume <Download size={16} />
              </motion.button>
            </motion.div>
            <motion.div
              className="location"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.55 }}
            >
              <MapPin size={15} /> Cainta, Rizal, Philippines
            </motion.div>
          </motion.div>

          <motion.div
            className="system-visual"
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              className="hero-ambient-glow"
              animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.75, 0.45] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.img
              className="hero-profile-image"
              src={profileImage}
              alt="Steve Dela Cruz"
              animate={{ y: [-3, 4, -3] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="hero-visual-index">01 <span>—</span> DIGITAL SYSTEMS</div>
            <div className="hero-visual-caption">
              <span>Steve De La Cruz</span>
              <small>Full-stack developer · Rizal, PH</small>
            </div>
          </motion.div>
        </section>

        <HolidayCountdown />

        <div className="tech-marquee" aria-hidden="true">
          <div className="tech-marquee-track">
            {['React', 'TypeScript', 'Node.js', 'PHP', 'MySQL', 'System Design', 'React', 'TypeScript', 'Node.js', 'PHP', 'MySQL', 'System Design'].map((technology, index) => (
              <span key={`${technology}-${index}`}>{technology}<i /></span>
            ))}
          </div>
        </div>

        <section id="about" className="section">
          <motion.div
            className="section-heading"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="eyebrow">01 / ABOUT ME</p>
            <h2>From technical fundamentals<br />to complete systems.</h2>
          </motion.div>
          <div className="about-layout">
            <motion.div
              className="about-copy"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.65 }}
            >
              <p className="about-lead">
                I am Steve De La Cruz, a Full-Stack Developer, technology enthusiast, and aspiring IT entrepreneur with a strong passion for software development, technology, and problem-solving.
              </p>
              <p>
                My journey in technology started with hands-on technical work, including television installation and repair, basic electronics, computer hardware setup and troubleshooting, and air-conditioning installation and maintenance. Over time, my interest grew beyond hardware and technical services, leading me into the world of software development and system engineering.
              </p>
              <p>
                I have developed an interest in building practical, scalable, and user-centered digital solutions. My experience and projects involve developing various information systems, including school information management systems, human resource information systems, point of sale systems, barangay complaint management systems, and other business applications.
              </p>
              <p>
                My technical interests and experience include frontend development using React, JavaScript, TypeScript, HTML, and CSS; backend development using PHP and Node.js; database management using MySQL and SQLite; and integrating REST APIs and artificial intelligence into applications. I also explore modern development tools, deployment platforms, automation, and application security.
              </p>
              <p>
                Beyond writing code, I enjoy understanding how organizations operate and identifying opportunities where technology can improve existing processes. I am particularly interested in enterprise systems, business automation, ERP platforms, and integrated information management solutions.
              </p>
              <p>
                I consider myself a curious, creative, adaptable, and self-driven individual. I enjoy exploring unfamiliar technologies, experimenting with new tools, learning through practical experience, and turning ideas into functional applications. I also recognize that learning is a continuous process, and I constantly challenge myself to improve my technical knowledge, programming fundamentals, and problem-solving abilities.
              </p>
              <p>
                Outside software development, I have interests in photography, visual design, creative storytelling, music and songwriting, electronics, hardware troubleshooting, and learning new languages, particularly Japanese.
              </p>
              <p>
                I also have an entrepreneurial mindset. Being involved in the planning of an IT Consultancy Enterprise has strengthened my interest in creating technology-driven solutions, collaborating with other professionals, and eventually developing software products that can serve businesses, educational institutions, government organizations, and communities.
              </p>
              <motion.div
                className="about-quote"
                whileHover={{ scale: 1.01, x: 4 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <p>
                  &ldquo;I believe that technology is more than just writing code. It is about understanding problems, designing solutions, continuously improving, and creating something meaningful that people can actually use.&rdquo;
                </p>
              </motion.div>
              <motion.div
                className="about-goal-card"
                whileHover={{ scale: 1.01, y: -2 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <span className="goal-tag">CORE GOAL</span>
                <p>
                  <strong>My goal is to continue growing as a software developer, strengthen my expertise in information systems and enterprise software, and contribute to building innovative digital solutions that make a real difference.</strong>
                </p>
              </motion.div>
            </motion.div>
            <aside className="about-sidebar" aria-label="Key highlights">
              <div className="highlight-grid">
                {[
                  [Layers3, 'System Architecture', 'LGU, School, HRIS, POS & business management systems'],
                  [Building2, 'Business & ERP Automation', 'Digitizing complex organizational processes & workflows'],
                  [Zap, 'Full-Stack & AI Versatility', 'React, Node.js, PHP, MySQL, SQLite & AI integrations'],
                  [Wrench, 'Hardware & Electronics Roots', 'Hands-on technical foundation in electronics & troubleshooting'],
                  [BriefcaseBusiness, 'IT Consultancy Mindset', 'Scalable software solutions for institutions & communities'],
                  [Sparkles, 'Creative Pursuits', 'Photography, visual design, music songwriting & Japanese'],
                ].map(([Icon, title, text], index) => {
                  const HighlightIcon = Icon as typeof Layers3
                  return (
                    <motion.div
                      className="highlight-card"
                      key={String(title)}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ delay: index * 0.06, duration: 0.45 }}
                      whileHover={{ y: -6, scale: 1.02 }}
                    >
                      <HighlightIcon size={20} />
                      <h3>{String(title)}</h3>
                      <p>{String(text)}</p>
                    </motion.div>
                  )
                })}
              </div>
            </aside>
          </div>
        </section>

        <section id="skills" className="section">
          <motion.div
            className="section-heading"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
          >
            <p className="eyebrow">02 / SKILLS</p>
            <h2>Capabilities across the stack.</h2>
          </motion.div>
          <div className="skills-layout">
            <div className="skill-tabs" role="tablist">
              {skills.map((skill, index) => {
                const isActive = skillTab === index
                return (
                  <button
                    key={skill.title}
                    role="tab"
                    aria-selected={isActive}
                    className={isActive ? 'active' : ''}
                    onClick={() => setSkillTab(index)}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeSkillTabIndicator"
                        className="skill-tab-indicator"
                        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                      />
                    )}
                    <skill.icon size={18} style={{ position: 'relative', zIndex: 1 }} />
                    <span style={{ position: 'relative', zIndex: 1 }}>{skill.title}</span>
                    <ChevronRight size={16} style={{ position: 'relative', zIndex: 1 }} />
                  </button>
                )
              })}
            </div>
            <div className="skill-panel">
              <AnimatePresence mode="wait">
                <motion.div
                  key={skillTab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                >
                  <p className="eyebrow">{skills[skillTab].title}</p>
                  <h3>{skills[skillTab].title} toolkit</h3>
                  <div className="table-scroll">
                    <table className="portfolio-table skills-table">
                      <thead><tr><th scope="col">No.</th><th scope="col">Technology</th></tr></thead>
                      <tbody>
                    {skills[skillTab].items.map((item, index) => {
                      const technologyIcon = technologyIcons[item]
                      const CategoryIcon = skills[skillTab].icon

                      return (
                        <motion.tr
                          key={item}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03, duration: 0.3 }}
                        >
                          <td className="table-index">{String(index + 1).padStart(2, '0')}</td>
                          <td>
                            <span className="table-technology">
                              <span
                                className={`technology-logo ${technologyIcon ? 'has-brand-icon' : 'concept-icon'}`}
                                style={technologyIcon ? { color: `#${technologyIcon.hex}` } : undefined}
                              >
                                {technologyIcon ? (
                                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                    <path fill="currentColor" d={technologyIcon.path} />
                                  </svg>
                                ) : (
                                  <CategoryIcon size={18} aria-hidden="true" />
                                )}
                              </span>
                              <span className="technology-name">{item}</span>
                            </span>
                          </td>
                        </motion.tr>
                      )
                    })}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        <section id="experience" className="section">
          <motion.div
            className="section-heading"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
          >
            <p className="eyebrow">03 / JOURNEY</p>
            <h2>Professional experience.</h2>
          </motion.div>
          <div className="table-scroll">
            <table className="portfolio-table experience-table">
              <thead><tr><th scope="col">Year</th><th scope="col">Experience</th><th scope="col">Focus</th></tr></thead>
              <tbody>
                {experience.map(([year, title, text]) => (
                  <tr key={year}>
                    <td className="table-index">{year}</td>
                    <th scope="row">{title}</th>
                    <td className="table-secondary">{text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="projects" className="section">
          <motion.div
            className="section-heading row-heading"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
          >
            <div><p className="eyebrow">04 / PROJECTS</p><h2>Selected work.</h2></div>
            <div className="project-filters">
              {filters.map(item => {
                const isActive = filter === item
                return (
                  <button
                    key={item}
                    className={isActive ? 'active' : ''}
                    onClick={() => setFilter(item)}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeFilterIndicator"
                        className="filter-pill-bg"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span style={{ position: 'relative', zIndex: 1 }}>{item}</span>
                  </button>
                )
              })}
            </div>
          </motion.div>
          <div className="table-scroll">
            <table className="portfolio-table projects-table">
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  <th scope="col">Domain</th>
                  <th scope="col">Technology</th>
                  <th scope="col">Status</th>
                  <th scope="col"><span className="visually-hidden">Case study</span></th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {filteredProjects.map((project, index) => (
                    <motion.tr
                      key={project.name}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, delay: index * 0.025 }}
                    >
                      <th scope="row">
                        <div className="project-row-main">
                          <button
                            className="project-thumbnail-button"
                            onClick={() => openProjectImage(project)}
                            aria-label={`View ${project.name} image full screen`}
                          >
                            <img src={project.image} alt="" />
                            <Maximize2 size={16} aria-hidden="true" />
                          </button>
                          <button className="project-row-button" onClick={() => openProject(project)}>
                            <strong>{project.name}</strong><small>{project.description}</small>
                          </button>
                        </div>
                      </th>
                      <td><span className="table-category">{project.category}</span></td>
                      <td><div className="project-tags">{project.technologies.slice(0, 4).map(tech => <span key={tech}>{tech}</span>)}</div></td>
                      <td><span className="table-status">{project.status}</span></td>
                      <td>
                        <button className="table-action" onClick={() => openProject(project)} aria-label={`View ${project.name} case study`}>
                          <ArrowUpRight size={17} />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </section>

        <section id="services" className="section">
          <motion.div
            className="section-heading"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
          >
            <p className="eyebrow">05 / SERVICES</p>
            <h2>How I can help.</h2>
          </motion.div>
          <div className="table-scroll">
            <table className="portfolio-table services-table">
              <thead><tr><th scope="col">No.</th><th scope="col">Service</th><th scope="col">What I do</th></tr></thead>
              <tbody>
                {services.map(([title, text, Icon], index) => (
                  <tr key={title}>
                    <td className="table-index">{String(index + 1).padStart(2, '0')}</td>
                    <th scope="row"><span className="table-service"><Icon size={17} />{title}</span></th>
                    <td className="table-secondary">{text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section process-section">
          <motion.div
            className="section-heading"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6 }}
          >
            <p className="eyebrow">06 / PROCESS</p>
            <h2>A structured way to build.</h2>
          </motion.div>
          <div className="table-scroll">
            <table className="portfolio-table process-table">
              <thead><tr><th scope="col">Step</th><th scope="col">Stage</th><th scope="col">Activity</th></tr></thead>
              <tbody>
                {[
              ['Discovery', 'Understand goals, problems, and requirements.'],
              ['Analysis', 'Study workflows, stakeholders, and data needs.'],
              ['Planning', 'Design the architecture, modules, and database.'],
              ['Development', 'Build interfaces, services, APIs, and integrations.'],
              ['Testing', 'Validate features and improve reliability.'],
              ['Deployment', 'Configure production environments and release.'],
              ['Maintenance', 'Monitor, troubleshoot, and improve the system.'],
            ].map(([title, text], index) => (
                  <tr key={title}>
                    <td className="table-index">{String(index + 1).padStart(2, '0')}</td>
                    <th scope="row">{title}</th>
                    <td className="table-secondary">{text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section education-section">
          <motion.div
            className="education-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.65 }}
            whileHover={{ y: -4 }}
          >
            <motion.div
              className="education-icon"
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.7, ease: 'easeInOut' }}
            >
              <GraduationCap size={28} />
            </motion.div>
            <div>
              <p className="eyebrow">EDUCATION</p>
              <h2>Bachelor of Science in<br />Information Systems</h2>
              <span>One Cainta College · 2022–2027 · Pursuing degree</span>
              <div className="education-history">
                <p><strong>Senior High School</strong><br />Taytay Senior High School · 2017–2019 · With High Honors</p>
                <p><strong>Junior High School</strong><br />Manuel I. Santos Memorial National High School · 2013–2017 · Grade 7–10</p>
              </div>
            </div>
            <div className="interests"><p>Academic interests</p>{['Information Systems', 'Enterprise Software', 'Database Engineering', 'Business Automation', 'AI Integration'].map(item => <span key={item}>{item}</span>)}</div>
          </motion.div>
        </section>

        <section id="contact" className="section contact-section">
          <motion.div
            className="contact-copy"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6 }}
          >
            <p className="eyebrow">07 / CONTACT</p>
            <h2>Let’s build something <span>meaningful.</span></h2>
            <p>Have a project, collaboration, or opportunity in mind? Reach out through email or phone.</p>
            <div className="contact-details">
              <div>
                <Mail size={18} />
                <span>
                  <small>Email</small>
                  <a href="mailto:steve.dlcrz08@gmail.com">steve.dlcrz08@gmail.com</a>
                  <a href="mailto:steve.dlcrz858@gmail.com">steve.dlcrz858@gmail.com</a>
                </span>
              </div>
              <div>
                <Phone size={18} />
                <span>
                  <small>Phone</small>
                  <a href="tel:+639610394664">0961 039 4664</a>
                </span>
              </div>
            </div>
          </motion.div>
          <motion.div
            className="contact-form-card"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <p className="eyebrow">PROJECT INQUIRY</p>
            <h3>Tell me what you have in mind.</h3>
            <form className="contact-form" onSubmit={handleContactSubmit}>
              <div className="form-row">
                <label>
                  Your name
                  <input name="name" type="text" autoComplete="name" placeholder="Juan Dela Cruz" required />
                </label>
                <label>
                  Email address
                  <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
                </label>
              </div>
              <label>
                What can I help you with?
                <select name="inquiry" defaultValue="" required>
                  <option value="" disabled>Select an inquiry type</option>
                  <option value="Hiring / employment">Hiring me / employment</option>
                  <option value="Project build">Build a project</option>
                  <option value="Commission">Commission / freelance work</option>
                  <option value="Consultation">Consultation or collaboration</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <label>
                Project details
                <textarea name="message" rows={5} placeholder="Share a few details about your project or inquiry..." required />
              </label>
              <button className="primary-button" type="submit">
                Continue to email <ArrowUpRight size={17} />
              </button>
              <p className="contact-form-note">Your email app will open with this message ready to send.</p>
            </form>
          </motion.div>
        </section>

      </main>

      <footer>
        <motion.button
          className="brand"
          onClick={() => scrollTo('home')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span>SDC</span>
        </motion.button>
        <p>Turning ideas into systems.</p>
        <div className="holiday-footer-decor" aria-hidden="true">
          <svg className="holiday-decor-item holiday-tree" viewBox="0 0 40 48">
            <path className="tree-topper" d="m20 1 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7Z" />
            <path className="tree-branch" d="m20 9-9 12h5L7 32h8l-5 8h20l-5-8h8l-9-11h5Z" />
            <path className="tree-trunk" d="M17 39h6v7h-6z" />
            <circle className="tree-bauble" cx="20" cy="19" r="1.5" />
            <circle className="tree-bauble tree-bauble-red" cx="15" cy="29" r="1.5" />
            <circle className="tree-bauble" cx="25" cy="33" r="1.5" />
          </svg>
          <svg className="holiday-decor-item holiday-wreath" viewBox="0 0 48 48">
            <circle className="wreath-base" cx="24" cy="24" r="16" />
            {Array.from({ length: 12 }, (_, index) => (
              <ellipse
                key={index}
                className="wreath-leaf"
                cx="24"
                cy="8"
                rx="3"
                ry="7"
                transform={`rotate(${index * 30} 24 24)`}
              />
            ))}
            <circle className="wreath-berry" cx="35" cy="17" r="2" />
            <circle className="wreath-berry" cx="37" cy="21" r="2" />
            <path className="wreath-bow" d="m35 12 5-4-1 6 4 2-6 1m-2-5-5-4 1 6-4 2 6 1" />
          </svg>
          <svg className="holiday-decor-item holiday-candy-cane" viewBox="0 0 32 48">
            <defs><clipPath id="candy-cane-clip"><path d="M7 45V16a9 9 0 0 1 18 0v5" /></clipPath></defs>
            <path className="cane-outline" d="M7 45V16a9 9 0 0 1 18 0v5" />
            <path className="cane-stripes" d="M3 26 15 14M3 39l22-22M9 49l18-18M15 52l14-14" clipPath="url(#candy-cane-clip)" />
          </svg>
          <svg className="holiday-decor-item holiday-gift" viewBox="0 0 48 44">
            <path className="gift-box" d="M5 18h38v24H5z" />
            <path className="gift-lid" d="M3 13h42v8H3z" />
            <path className="gift-ribbon" d="M21 13h6v29h-6z" />
            <path className="gift-bow" d="M24 13c-13 0-15-10-8-10 5 0 8 6 8 10Zm0 0c13 0 15-10 8-10-5 0-8 6-8 10Z" />
            <path className="gift-bow-knot" d="M22 11h4v4h-4z" />
          </svg>
        </div>
        <motion.button
          className="back-top"
          onClick={() => scrollTo('home')}
          aria-label="Back to top"
          whileHover={{ scale: 1.15, y: -3 }}
          whileTap={{ scale: 0.95 }}
        >
          ↑
        </motion.button>
      </footer>

      <article className="resume-print" aria-label="Printable resume">
        <header className="resume-header">
          <img className="resume-photo" src={resumePortrait} alt="Steve De La Cruz" />
          <div className="resume-header-copy">
            <h1>De La Cruz Steve C.</h1>
            <p>UI/UX &amp; Full-Stack Developer</p>
            <div>0961 039 4664 · Steve.dlcrz08@gmail.com</div>
            <div>81 Narra St., Brgy. San Roque, Madera Homes 1, Cainta, Rizal</div>
          </div>
        </header>
        <section className="resume-section">
          <h2>Professional Summary</h2>
          <p>Information Systems undergraduate and full-stack developer experienced in UI/UX, web applications, databases, business systems, technical support, and enterprise solutions. Skilled in turning organizational workflows into practical, scalable, and maintainable digital platforms.</p>
        </section>
        <section className="resume-section resume-columns">
          <div>
            <h2>Technical Skills</h2>
            {skills.map(skill => (
              <p key={skill.title}><strong>{skill.title}:</strong> {skill.items.join(', ')}</p>
            ))}
          </div>
          <div>
            <h2>Education</h2>
            <p><strong>One Cainta College</strong><br />2022–2027 · Bachelor of Science in Information Systems<br />Currently pursuing</p>
            <p><strong>Taytay Senior High School</strong><br />2017–2019 · Grade 11–12 · With High Honors</p>
            <p><strong>Manuel I. Santos Memorial National High School</strong><br />2013–2017 · Grade 7–10</p>
          </div>
        </section>
        <section className="resume-section">
          <h2>Professional Experience</h2>
          {experience.map(([year, title, text]) => (
            <div className="resume-experience" key={year}>
              <span>{year}</span>
              <div><strong>{title}</strong><p>{text}</p></div>
            </div>
          ))}
        </section>
        <section className="resume-section">
          <h2>Selected Project Areas</h2>
          <p>School enrollment and scheduling, HR information systems, POS and inventory, campus lost-and-found, counseling appointments, and academic scheduling systems.</p>
        </section>
      </article>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            className="modal-backdrop"
            role="presentation"
            onMouseDown={() => setSelectedProject(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              className="project-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              onMouseDown={event => event.stopPropagation()}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            >
              <button className="icon-button modal-close" onClick={() => setSelectedProject(null)} aria-label="Close project details"><X /></button>
              <p className="eyebrow">{selectedProject.category} / Case Study</p>
              <h2 id="project-modal-title">{selectedProject.name}</h2>
              <p className="modal-description">{selectedProject.description}</p>
              {selectedProject.previewImages && (
                <div className="modal-slideshow">
                  <div className="modal-preview">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={modalPreviewIndex}
                        src={selectedProject.previewImages[modalPreviewIndex]}
                        alt={`${selectedProject.name} screenshot ${modalPreviewIndex + 1}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => openProjectImage(selectedProject, modalPreviewIndex)}
                        onKeyDown={event => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            openProjectImage(selectedProject, modalPreviewIndex)
                          }
                        }}
                        aria-label="Open screenshot full screen"
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -18 }}
                        transition={{ duration: 0.38 }}
                      />
                    </AnimatePresence>
                    <button
                      className="slideshow-arrow slideshow-prev"
                      onClick={() => setModalPreviewIndex(current => (current - 1 + selectedProject.previewImages!.length) % selectedProject.previewImages!.length)}
                      aria-label="Previous screenshot"
                    ><ChevronLeft size={18} /></button>
                    <button
                      className="slideshow-arrow slideshow-next"
                      onClick={() => setModalPreviewIndex(current => (current + 1) % selectedProject.previewImages!.length)}
                      aria-label="Next screenshot"
                    ><ChevronRight size={18} /></button>
                  </div>
                  <div className="project-gallery" aria-label={`${selectedProject.name} screenshot gallery`}>
                    {selectedProject.previewImages.map((preview, index) => (
                      <button
                        className={`gallery-image ${index === modalPreviewIndex ? 'active' : ''}`}
                        key={preview}
                        onClick={() => openProjectImage(selectedProject, index)}
                        aria-label={`View screenshot ${index + 1} full screen`}
                      >
                        <img src={preview} alt="" />
                        <span>{String(index + 1).padStart(2, '0')}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {!selectedProject.previewImages && (
                <div className="modal-preview">
                  <button className="modal-image-button" onClick={() => openProjectImage(selectedProject)} aria-label="Open project image full screen">
                    <img src={selectedProject.image} alt={`${selectedProject.name} interface`} />
                  </button>
                </div>
              )}
              <div className="modal-grid">
                <div><h3>Problem</h3><p>{selectedProject.problem}</p></div>
                <div><h3>Solution</h3><p>{selectedProject.solution}</p></div>
              </div>
              <div className="modal-grid">
                <div><h3>Key features</h3><ul>{selectedProject.features.map(feature => <li key={feature}><CheckCircle2 size={14} /> {feature}</li>)}</ul></div>
                <div><h3>My role</h3><p>{selectedProject.role}</p><h3>Technology stack</h3><div className="project-tags">{selectedProject.technologies.map(tech => <span key={tech}>{tech}</span>)}</div></div>
              </div>
              <div className="modal-links">
                {selectedProject.repositoryUrl ? (
                  <a href={selectedProject.repositoryUrl} target="_blank" rel="noreferrer">
                    <Code2 size={16} /> View repository
                  </a>
                ) : (
                  <button onClick={() => setNotice('Repository URL not added yet.')}><Code2 size={16} /> Repository placeholder</button>
                )}
                <button onClick={() => setNotice('Live demo URL not added yet.')}><ExternalLink size={16} /> Live demo placeholder</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {fullscreenProject && (
          <motion.div
            className="image-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${fullscreenProject.name} image viewer`}
            onMouseDown={event => {
              if (event.target === event.currentTarget) setFullscreenProject(null)
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button className="icon-button lightbox-close" onClick={() => setFullscreenProject(null)} aria-label="Close full-screen image"><X /></button>
            <p className="lightbox-caption">{fullscreenProject.name}</p>
            <motion.img
              key={`${fullscreenProject.name}-${fullscreenImageIndex}`}
              className="lightbox-image"
              src={fullscreenImages[fullscreenImageIndex] ?? fullscreenProject.image}
              alt={`${fullscreenProject.name} screenshot ${fullscreenImageIndex + 1}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            />
            {fullscreenImages.length > 1 && (
              <>
                <button
                  className="lightbox-arrow lightbox-prev"
                  onClick={() => setFullscreenImageIndex(index => (index - 1 + fullscreenImages.length) % fullscreenImages.length)}
                  aria-label="Previous screenshot"
                ><ChevronLeft size={24} /></button>
                <button
                  className="lightbox-arrow lightbox-next"
                  onClick={() => setFullscreenImageIndex(index => (index + 1) % fullscreenImages.length)}
                  aria-label="Next screenshot"
                ><ChevronRight size={24} /></button>
                <span className="lightbox-counter">{fullscreenImageIndex + 1} / {fullscreenImages.length}</span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notice && <motion.button className="toast" onClick={() => setNotice('')} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>{notice}<X size={16} /></motion.button>}
      </AnimatePresence>
    </div>
  )
}

export default App
