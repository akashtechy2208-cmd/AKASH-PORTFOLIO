import { lazy, Suspense, useEffect, useState, type AnchorHTMLAttributes, type FormEvent, type ReactNode } from 'react'
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays, Code, Download, ExternalLink, Mail, Network, ShieldCheck } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { eventCertificates, resolveAssetUrl, type PortfolioContent } from './data'
import CardNav from './components/CardNav.jsx'
import CardSwap, { Card } from './components/CardSwap.jsx'
import CircularCarousel from './components/CircularCarousel.jsx'
import LogoLoop from './components/LogoLoop.jsx'
import ScrollExpand from './components/ScrollExpand.jsx'
import ScrollFloat from './components/ScrollFloat.jsx'
import MotionEnhancements from './components/MotionEnhancements'
import { HalftoneReveal } from './components/ReactBits'
import ProjectTextReveal from './components/ProjectTextReveal'
import ReflectiveCard from './components/ReflectiveCard'
import ScrollStack, { ScrollStackItem } from './components/ScrollStack'
import StarBorder from './components/StarBorder.jsx'
import TechText from './components/TechText.jsx'
import ThoughtLine from './components/ThoughtLine'
import WebThreads from './components/WebThreads.jsx'
import AchievementDriftWall from './components/AchievementDriftWall'
import { supabaseClient } from './cms/supabaseClient'
import { usePortfolioContent } from './cms/usePortfolioContent'
import './App.css'

const AdminContentEditor = lazy(() => import('./cms/AdminContentEditor'))

function getCardNavItems(content: PortfolioContent) {
  return [
  {
    label: 'Portfolio',
    description: 'Profile, capabilities, and education.',
    bgColor: 'linear-gradient(180deg, #202020 0%, #0b0b0b 100%)',
    textColor: '#f4f4f5',
    links: [
      { label: 'Home', href: '/' },
      { label: 'About', href: '/about' },
      { label: 'Skills', href: '/skills' },
      { label: 'Education', href: '/education' },
    ],
  },
  {
    label: 'Experience',
    description: 'Internships and practical learning.',
    links: [
      { label: 'All internships', href: '/internships' },
      ...content.internships.map((item) => ({ label: item.name, href: `/internships/${item.slug}` })),
    ],
  },
  {
    label: 'Projects',
    description: 'Security labs, assessments, and IoT work.',
    links: [
      { label: 'All projects', href: '/projects' },
      ...content.projects.map((item) => ({ label: item.title, href: `/projects/${item.slug}` })),
    ],
  },
  {
    label: 'Community',
    description: 'Organizations, credentials, and recognition.',
    links: [
      { label: 'Community', href: '/community' },
      { label: 'Certifications', href: '/certifications' },
      { label: 'Achievements', href: '/achievements' },
      { label: 'Events', href: '/events' },
    ],
  },
  ]
}

function App() {
  const [scrolled, setScrolled] = useState(false)
  const [introVisible, setIntroVisible] = useState(true)
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const { content, loadError } = usePortfolioContent()
  const cardNavItems = getCardNavItems(content)
  const showIntro = introVisible && !reduceMotion && location.pathname !== '/community'

  useEffect(() => {
    if (reduceMotion) return undefined
    const timeout = window.setTimeout(() => setIntroVisible(false), 3800)
    return () => window.clearTimeout(timeout)
  }, [reduceMotion])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  return (
    <>
      <div className="site-background" aria-hidden="true">
        <WebThreads
          colors={['#ff1f1f', '#ff6b6b']}
          coreColor="#ffffff"
          backgroundColor="transparent"
          threadCount={6}
          speed={0.12}
          brightness={1.15}
          opacity={0.95}
          intro={false}
          mouseInteraction={false}
          pulseOnClick={false}
          dpr={0.85}
          className="site-web-threads"
        />
      </div>
      {location.pathname === '/community' && (
        <div className="community-page-transition" aria-hidden="true">
          <img src={resolveAssetUrl('/images/gamkers-logo.png')} alt="" />
        </div>
      )}
      {showIntro && (
        <div className="opening-screen" role="status" aria-label="Loading Akash M portfolio">
          <div className="opening-screen__frame">
            <span className="opening-screen__index">AKASH M / SYSTEM</span>
            <ThoughtLine
              label="Initializing portfolio"
              doneLabel="Portfolio ready"
              steps={[
                'Loading profile',
                'Initializing security projects',
                'Preparing internship experience',
              ]}
              working
              settleAfter={3.2}
              settleDuration={450}
              breathPeriod={1.5}
              fontSize={16}
              color="#e9e4de"
              glyphColor="#dc2626"
              shimmerDuration={1.8}
              collapsible
              collapseOnSettle
              className="opening-thought"
            />
          </div>
        </div>
      )}
      <div className="app-shell">
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <CardNav
          items={cardNavItems}
          cta={{ label: 'Contact me', href: '/contact' }}
          theme="dark"
          surface="glass"
          openOn="click"
          cardEffect="rise"
          maxWidth={1080}
          cardHeight={230}
          accentColor="#dc2626"
          ariaLabel="Primary navigation"
          linkComponent={CardNavLink}
          className="portfolio-card-nav"
        />
      </header>

      {loadError && <div className="cms-load-error" role="alert">{loadError} Showing the bundled portfolio content until this is fixed.</div>}

      <motion.main
        className="route-stage"
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: 'easeOut' }}
      >
        <Routes>
          <Route path="/" element={<HomePage content={content} />} />
          <Route path="/about" element={<AboutPage content={content} />} />
          <Route path="/skills" element={<SkillsPage content={content} />} />
          <Route path="/internships" element={<InternshipsPage content={content} />} />
          <Route path="/internships/:slug" element={<InternshipDetailPage content={content} />} />
          <Route path="/projects" element={<ProjectsPage content={content} />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage content={content} />} />
          <Route path="/certifications" element={<CertificationsPage content={content} />} />
          <Route path="/achievements" element={<AchievementsPage content={content} />} />
          <Route path="/community" element={<CommunityPage content={content} />} />
          <Route path="/events" element={<EventsPage content={content} />} />
          <Route path="/education" element={<EducationPage content={content} />} />
          <Route path="/contact" element={<ContactPage content={content} />} />
          <Route path="/admin" element={<AdminSetupPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </motion.main>
      <Footer githubUrl={content.githubUrl} />
      <MotionEnhancements routeKey={location.pathname} />
      </div>
    </>
  )
}

function CardNavLink({ href, className, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }) {
  const { pathname } = useLocation()
  const internal = href?.startsWith('/') ?? false
  const active = internal && (pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)))
  const linkProps = {
    ...props,
    className: `${className ?? ''}${active ? ' is-active' : ''}`,
    'aria-current': active ? 'page' as const : undefined,
    'data-active': active ? '' : undefined,
  }

  return internal && href ? <Link to={href} {...linkProps} /> : <a href={href} {...linkProps} />
}

function HomePage({ content }: { content: PortfolioContent }) {
  const technologyIconSources: Record<string, string> = {
    'Active Directory': resolveAssetUrl('/images/technology-logos/active-directory.svg'),
    BloodHound: resolveAssetUrl('/images/technology-logos/bloodhound.svg'),
    Wireshark: resolveAssetUrl('/images/technology-logos/wireshark.svg'),
    Python: resolveAssetUrl('/images/technology-logos/python.svg'),
    Wazuh: resolveAssetUrl('/images/technology-logos/wazuh.svg'),
    Snort: resolveAssetUrl('/images/technology-logos/snort.svg'),
    Nmap: resolveAssetUrl('/images/technology-logos/nmap.png'),
    ESP32: resolveAssetUrl('/images/technology-logos/esp32.svg'),
  }
  const technologyLogoItems = content.technologyLogos.map((title) => ({
    title: title === 'Wazuh' ? undefined : title,
    node: (
      <span className={`tech-logo-mark${title === 'Wazuh' ? ' tech-logo-mark--wordmark' : ''}${technologyIconSources[title] ? '' : ' is-fallback'}`}>
        <span className="tech-logo-fallback" aria-hidden="true">
          {title.split(/\s+/).map((word) => word[0]).join('').slice(0, 2)}
        </span>
        {technologyIconSources[title] && (
          <img
            src={technologyIconSources[title]}
            alt={title === 'Wazuh' ? 'Wazuh' : ''}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
              event.currentTarget.parentElement?.classList.add('is-fallback')
            }}
          />
        )}
      </span>
    ),
  }))

  return (
    <>
      <section className="hero">
        <div className="hero-shade" />
        <div className="hero-copy">
          <div className="status-line"><span className="status-dot" /> AVAILABLE FOR CYBERSECURITY OPPORTUNITIES</div>
          <p className="hero-kicker">JUNIOR PENETRATION TESTER <span>/</span> ACTIVE DIRECTORY SECURITY</p>
          <h1 className="hero-tech-name" aria-label="AKASH M">
            <TechText
              text="AKASH M"
              fontFamily="Manrope, Segoe UI, sans-serif"
              fontWeight={700}
              fontSize={150}
              letterSpacing={-0.02}
              color="#ffffff"
              accentColor="#ffffff"
              align="left"
              intro="assemble"
              introDuration={1.6}
              className="hero-name-text"
            />
          </h1>
          <p className="hero-intro">Breaking down attack paths.<br />Understanding security. Building practical skills.</p>
          <p className="hero-description">Exploring Windows domain security, Active Directory attack paths, network security, and red team techniques.</p>
          <div className="hero-actions">
            {content.resumeUrl ? (
              <StarBorder as="a" className="button button-quiet" href={content.resumeUrl} target="_blank" rel="noreferrer">
                <Download size={15} /> Download resume
              </StarBorder>
            ) : (
              <StarBorder className="button button-unavailable" type="button" disabled title="Upload a resume PDF in /admin to enable downloads">
                <Download size={15} /> Resume not uploaded
              </StarBorder>
            )}
            <StarBorder as={Link} className="button button-primary" to="/projects">Explore projects <ArrowUpRight size={16} /></StarBorder>
            <StarBorder as={Link} className="button button-quiet" to="/contact">Contact me <ArrowDownRight size={16} /></StarBorder>
          </div>
          <div className="social-links">
            <a href={content.githubUrl} target="_blank" rel="noreferrer"><Code size={16} /> GitHub <ExternalLink size={12} /></a>
            <a href={content.linkedinUrl} target="_blank" rel="noreferrer"><Network size={16} /> LinkedIn <ExternalLink size={12} /></a>
          </div>
        </div>
        <div className="hero-image-frame">
          <ReflectiveCard
            name="AKASH M"
            imageSrc={resolveAssetUrl(content.heroImage?.src ?? '/images/akash-hero.jpeg')}
            imageAlt={content.heroImage?.alt ?? 'Akash standing in a burgundy shirt'}
            role="Cybersecurity / Penetration Testing"
            badge="PROFILE"
            status="AVAILABLE"
            statusColor="#9cb179"
            idLabel="FOCUS"
            idValue="ACTIVE DIRECTORY"
            theme="dark"
            width={390}
            height={500}
            radius={18}
            tint="#b91c1c"
            metalness={0.72}
            roughness={0.38}
            blurStrength={8}
            grayscale={0.35}
            warp={0.8}
            warpScale={1.1}
            shine={1.25}
            glare={0.58}
            intro
            className="hero-reflective-card"
            style={{ '--rc-width': '100%' }}
          />
          <span className="frame-index">PROFILE / 001</span>
        </div>
        <div className="hero-bottom">
          <span>01 — PORTFOLIO OVERVIEW</span>
          <Link to="/about">SCROLL TO EXPLORE <ArrowDownRight size={14} /></Link>
        </div>
      </section>
      <div className="hero-terminal-dock">
        <Terminal />
      </div>

      <section className="section home-intro">
        <SectionHeading index="01" eyebrow="PROFILE" title="Curious by design. Practical by habit." />
        <div className="intro-grid">
          <p className="large-copy">I focus on understanding how systems fit together — from Windows domain relationships to the signals that reveal suspicious activity.</p>
          <div className="intro-aside">
            <p>My work spans Active Directory security, network analysis, web application testing, and small security tools built to learn by doing.</p>
            <Link className="text-link" to="/about">More about me <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>

      <section className="focus-band">
        <h2 className="tools-loop-heading">Tools &amp; Skills</h2>
        <div className="focus-loop">
          <LogoLoop
            logos={technologyLogoItems}
            speed={42}
            scrollBoost={0.3}
            direction="left"
            logoHeight={56}
            gap={26}
            pauseOnHover={false}
            fadeOut
            fadeOutWidth={0.07}
            scaleOnHover
            labels="below"
            ariaLabel="Tools and skills"
            respectReducedMotion={false}
            intro
          />
        </div>
      </section>

      <section className="my-story-section" aria-label="My story">
        <ScrollExpand
          src={resolveAssetUrl('/images/my-story.jpeg')}
          alt="Akash standing beside his motorcycle"
          title="My Story"
          scrollHint="Scroll to read my story"
          startWidth={42}
          startHeight={58}
          startRadius={20}
          mediaZoom={1.12}
          scrollDistance={1.1}
          holdDistance={0.3}
          className="my-story-expand"
        >
          <div className="my-story-copy">
            <span className="eyebrow">MY STORY</span>
            <p>My cybersecurity journey started with curiosity about how systems, networks, and security vulnerabilities work.</p>
            <p>I developed my skills through hands-on labs, CTF challenges, internships, and practical cybersecurity projects.</p>
            <p>My passion gradually evolved into Active Directory security, penetration testing, and enterprise security assessments.</p>
            <p>Through continuous learning and experimentation, I aim to understand attack techniques and build stronger security solutions.</p>
            <p>My goal is to become a skilled <strong>Active Directory Penetration Tester</strong> and contribute to a safer digital world.</p>
          </div>
        </ScrollExpand>
      </section>

      <section className="home-bottom">
        <div>
          <span className="eyebrow">NEXT STEP</span>
          <h2>Let’s talk security.</h2>
        </div>
        <StarBorder as={Link} className="button button-primary" to="/contact">Get in touch <ArrowUpRight size={16} /></StarBorder>
      </section>
    </>
  )
}

function AboutPage({ content }: { content: PortfolioContent }) {
  return (
    <PageFrame index="01" eyebrow="ABOUT" title="Security is a practice of asking better questions." intro="A junior penetration tester focused on Windows domain security, Active Directory enumeration, authentication mechanisms, and attack-path analysis.">
      <div className="about-grid">
        <div className="about-image"><HalftoneReveal src={resolveAssetUrl('/images/akash-about.jpeg')} alt="Akash M wearing a burgundy shirt" label="Profile photograph" /></div>
        <div className="about-copy">
          <h2>Professional introduction</h2>
          <p>Familiar with Kerberos, LDAP, SMB, NTLM, and common Active Directory assessment techniques, including Kerberoasting, AS-REP Roasting, and NTLM relay testing in controlled lab environments.</p>
          <p>Hands-on experience with BloodHound, NetExec, PowerView, Impacket, Responder, and Mimikatz. I also work with network traffic analysis, web application security testing, Python-based security tools, and intrusion detection using Wazuh and Snort.</p>
          <p>Passionate about red team operations, security research, CTF competitions, and continuously developing practical penetration testing skills.</p>
          <a className="text-link" href={content.githubUrl} target="_blank" rel="noreferrer">View GitHub profile <ArrowUpRight size={15} /></a>
        </div>
      </div>
      <div className="principle-grid">
        <Principle number="01" title="Interests" text="Red team operations, security research, CTF competitions, and practical security learning." />
        <Principle number="02" title="Technical focus" text="Windows domain security, authentication, attack-path analysis, and network visibility." />
        <Principle number="03" title="Learning journey" text="Building skills through controlled labs, internships, documentation, and iterative project work." />
        <Principle number="04" title="Career objective" text="Grow into a security practitioner who can assess systems thoughtfully and communicate findings clearly." />
      </div>
    </PageFrame>
  )
}

function SkillsPage({ content }: { content: PortfolioContent }) {
  return (
    <PageFrame index="02" eyebrow="CAPABILITIES" title="Tools are useful. Understanding is essential." intro="A categorized snapshot of the technologies and platforms I have worked with. No proficiency percentages are implied.">
      <div className="skills-grid">
        {content.skills.map((category, index) => (
          <article className="skill-card" key={category.title}>
            <div className="card-overline"><span>0{index + 1}</span><span>{String(category.items.length).padStart(2, '0')} TOOLS</span></div>
            <h2>{category.title}</h2>
            <div className="tag-list">{category.items.map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>
          </article>
        ))}
      </div>
    </PageFrame>
  )
}

function InternshipsPage({ content }: { content: PortfolioContent }) {
  return (
    <PageFrame index="03" eyebrow="EXPERIENCE" title="Learning in practical environments." intro="Internships and applied exercises spanning network visibility, web security testing, and detection concepts.">
      <section className="internship-featured" aria-label="Internship certificates">
        <SectionHeading index="01" eyebrow="CERTIFICATE HIGHLIGHTS" title="A closer look at each experience." />
        <CardSwap
          className="internship-certificate-swap"
          width={520}
          height={365}
          cardDistance={40}
          verticalDistance={44}
          depth={80}
          skewAmount={2}
          visibleCards={3}
          delay={5000}
          pauseOnHover
          theme="dark"
          ariaLabel="Internship certificate carousel"
        >
          {content.internships.filter((item) => item.certificate).map((item) => (
            <Card key={item.slug} className="internship-swap-card">
              <div className="internship-swap-card__header">
                <strong>{item.name}</strong>
                <span>{item.duration}</span>
              </div>
              <div className="internship-swap-card__media">
                {item.certificate?.kind === 'image' ? (
                  <img src={item.certificate.src} alt={item.certificate.label} draggable={false} />
                ) : (
                  <iframe
                    src={`${item.certificate?.src}#toolbar=0&navpanes=0&view=FitH`}
                    title={item.certificate?.label}
                    loading="lazy"
                  />
                )}
              </div>
              <Link className="internship-swap-card__link" to={`/internships/${item.slug}`}>
                View internship details <ArrowUpRight size={14} />
              </Link>
            </Card>
          ))}
        </CardSwap>
      </section>
    </PageFrame>
  )
}

function InternshipDetailPage({ content }: { content: PortfolioContent }) {
  const { slug } = useParams()
  const internship = content.internships.find((item) => item.slug === slug)
  if (!internship) return <NotFoundPage />
  return (
    <PageFrame index="03" eyebrow="INTERNSHIP DETAIL" title={internship.name} intro={`${internship.role} · ${internship.duration}`}>
      <Link className="back-link" to="/internships"><ArrowLeft size={15} /> All internships</Link>
      <div className="detail-layout">
        <div className="detail-main">
          <SectionHeading index="A" eyebrow="OVERVIEW" title="Context & responsibilities" />
          <p className="detail-lead">{internship.summary}</p>
          <ul className="detail-list">{internship.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul>
          <SectionHeading index="B" eyebrow="REFLECTION" title="What I learned" />
          <p className="detail-lead">{internship.learning}</p>
        </div>
        <aside className="detail-aside">
          <span className="eyebrow">TECHNOLOGIES</span>
          <div className="tag-list">{internship.tools.map((tool) => <span className="tag" key={tool}>{tool}</span>)}</div>
          <div className="detail-fact"><span>ROLE</span><strong>{internship.role}</strong></div>
          <div className="detail-fact"><span>DURATION</span><strong>{internship.duration}</strong></div>
        </aside>
      </div>
      {internship.certificate && (
        <section className="internship-certificate-section">
          <SectionHeading index="C" eyebrow="EVIDENCE" title="Internship certificate" />
          {internship.certificate.kind === 'image' ? (
            <a className="internship-certificate-image-link" href={internship.certificate.src} target="_blank" rel="noreferrer">
              <img src={internship.certificate.src} alt={internship.certificate.label} />
            </a>
          ) : (
            <div className="internship-certificate-pdf">
              <iframe src={`${internship.certificate.src}#view=FitH`} title={internship.certificate.label} />
              <a href={internship.certificate.src} target="_blank" rel="noreferrer">
                <Download size={15} /> Open certificate PDF
              </a>
            </div>
          )}
        </section>
      )}
    </PageFrame>
  )
}

function ProjectsPage({ content }: { content: PortfolioContent }) {
  return (
    <PageFrame index="04" eyebrow="PROJECTS" title="Experiments, assessments, and systems." intro="A selection of practical security work. Project screenshots, repositories, and documentation will be linked only when supplied.">
      <ScrollStack
        className="project-stack project-page-stack"
        useWindowScroll
        itemDistance={38}
        itemStackDistance={18}
        itemScale={0.018}
        baseScale={0.92}
        dimAmount={0.12}
        stackPosition="18%"
        smoothScroll
        snap
      >
        {content.projects.map((item, index) => (
          <ScrollStackItem key={item.slug} itemClassName={`project-stack-card project-stack-card-${index % 3}`}>
            <Link className="project-stack-link project-page-stack-link" to={`/projects/${item.slug}`}>
              <span className="project-stack-index">0{index + 1}</span>
              <div className="project-stack-copy">
                <span className="eyebrow">PROJECT / 0{index + 1}</span>
                <ProjectTextReveal text={item.title} />
                <p>{item.summary}</p>
              </div>
              <span className="project-stack-action">View project <ArrowUpRight size={17} /></span>
            </Link>
          </ScrollStackItem>
        ))}
      </ScrollStack>
      <AssetPrompt title="Project media" body="Replace the neutral media placeholders with genuine project screenshots, hardware photographs, documentation, or demo videos when available." />
    </PageFrame>
  )
}

function ProjectDetailPage({ content }: { content: PortfolioContent }) {
  const { slug } = useParams()
  const project = content.projects.find((item) => item.slug === slug)
  if (!project) return <NotFoundPage />
  return (
    <PageFrame index="04" eyebrow="PROJECT DETAIL" title={project.title} intro={project.summary}>
      <Link className="back-link" to="/projects"><ArrowLeft size={15} /> All projects</Link>
      <div className="project-detail-grid">
        {project.video?.src || project.images?.length || project.image?.src ? (
          <div className="project-gallery">
            {project.video?.src && (
              <div className="project-cover project-cover--video">
                <video src={project.video.src} controls preload="metadata" title={project.video.title} />
              </div>
            )}
            {(project.images?.length ? project.images : [project.image]).map((image, index) => (
              image ? (
                <div className="project-cover project-cover--image" key={image.src}>
                  <img src={image.src} alt={image.alt} loading={index === 0 ? 'eager' : 'lazy'} />
                </div>
              ) : null
            ))}
          </div>
        ) : (
          <div className="project-cover"><div className="project-cover-mark">PROJECT / {String(content.projects.indexOf(project) + 1).padStart(2, '0')}</div><span className="media-placeholder-label">Project image not provided</span></div>
        )}
        <aside className="project-meta">
          <span className="eyebrow">TECH STACK</span>
          <div className="tag-list">{project.tools.map((tool) => <span className="tag" key={tool}>{tool}</span>)}</div>
          {(project.repoUrl || project.demoUrl || project.report?.src) ? (
            <div className="project-external-links">
              {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer"><Code size={14} /> Repository <ArrowUpRight size={13} /></a>}
              {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Live / documentation <ArrowUpRight size={13} /></a>}
              {project.report?.src && <a href={project.report.src} download><Download size={14} /> Download report PDF <ArrowUpRight size={13} /></a>}
            </div>
          ) : (
            <div className="project-link-note"><ExternalLink size={15} /> Repository and demo links have not been provided.</div>
          )}
        </aside>
      </div>
      <section className="detail-section">
        <SectionHeading index="A" eyebrow="IMPLEMENTATION" title="What the project covers" />
        <ul className="detail-list">{project.details.map((item) => <li key={item}>{item}</li>)}</ul>
        {project.result && <p className="result-note"><ShieldCheck size={18} /> {project.result}</p>}
      </section>
      <AssetPrompt title="Project evidence" body="Add authentic screenshots, hardware photos where relevant, and project documentation. You can skip any item until it is ready." />
    </PageFrame>
  )
}

function CertificationsPage({ content }: { content: PortfolioContent }) {
  return (
    <PageFrame index="05" eyebrow="CERTIFICATIONS" title="Structured learning. Verifiable credentials." intro="Certificates and credential details shared for verification.">
      <div className="credential-grid">
        {content.certifications.map((certificate, index) => (
          <article className="credential-card" key={certificate.title}>
            {certificate.image ? (
              <a
                className="credential-preview"
                href={certificate.image.src}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${certificate.title} certificate image in a new tab`}
              >
                <img src={certificate.image.src} alt={certificate.image.alt} loading="lazy" />
              </a>
            ) : (
              <div className="credential-art"><BadgeCheck size={26} /><span>VERIFICATION / 0{index + 1}</span></div>
            )}
            <span className="eyebrow">{certificate.issuer}</span>
            <h2>{certificate.title}</h2>
            <div className="credential-meta"><span>Issued</span><strong>{certificate.issued}</strong></div>
            <div className="credential-meta"><span>Credential</span><strong>{certificate.credential}</strong></div>
            {certificate.skills.length > 0 && <div className="tag-list">{certificate.skills.map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>}
          </article>
        ))}
      </div>
    </PageFrame>
  )
}

function AchievementsPage({ content }: { content: PortfolioContent }) {
  return (
    <PageFrame index="06" eyebrow="RECOGNITION" title="Milestones made with a team." intro="Competition results, presentations, and community contributions shared in the provided details.">
      <AchievementDriftWall achievements={content.achievements} />
    </PageFrame>
  )
}

function EventsPage({ content }: { content: PortfolioContent }) {
  const [activeCertificateIndex, setActiveCertificateIndex] = useState(0)
  const [isSmallScreen, setIsSmallScreen] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(max-width: 600px)').matches
  ))
  const activeCertificate = eventCertificates[activeCertificateIndex] || eventCertificates[0]
  const carouselItems = eventCertificates.map((certificate) => ({
    src: resolveAssetUrl(certificate.image.src),
    alt: certificate.image.alt,
    title: certificate.title,
    subtitle: certificate.date,
  }))

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 600px)')
    const updateScreenSize = () => setIsSmallScreen(mediaQuery.matches)
    mediaQuery.addEventListener('change', updateScreenSize)
    return () => mediaQuery.removeEventListener('change', updateScreenSize)
  }, [])

  return (
    <PageFrame index="07" eyebrow="EVENTS" title="Showing up, sharing ideas, learning together." intro="Hackathons, conferences, meetups, presentations, and other events.">
      <div className="event-list">
        {content.events.map((event, index) => (
          <article className="event-row" key={event.title}>
            <span className="row-index">0{index + 1}</span>
            <div><h2>{event.title}</h2><p>{event.detail}</p><span className="event-venue">{event.venue}</span></div>
            <span className="event-date"><CalendarDays size={15} /> {event.date}</span>
          </article>
        ))}
      </div>
      <section className="event-certificates">
        <SectionHeading index="A" eyebrow="EVENT EVIDENCE" title="Certificates from events" />
        <div className="event-certificate-carousel-shell">
          <CircularCarousel
            items={carouselItems}
            preset={isSmallScreen ? 'panorama' : 'orbit'}
            cardWidth={isSmallScreen ? 300 : 280}
            aspectRatio={1.4}
            gap={24}
            autoplay="off"
            captions
            ariaLabel="Event certificates. Use arrow keys or drag to browse."
            fadeColor="#080808"
            onChange={setActiveCertificateIndex}
            onItemClick={(item: { src: string }) => window.open(item.src, '_blank', 'noopener,noreferrer')}
            className="event-certificate-carousel"
          />
        </div>
        {activeCertificate && (
          <article className="event-certificate-details" aria-live="polite">
            <div>
              <span className="eyebrow">{activeCertificate.organizer}</span>
              <h3>{activeCertificate.title}</h3>
              <p>{activeCertificate.detail}</p>
              <div className="event-certificate-details__meta">
                <span><CalendarDays size={14} /> {activeCertificate.date}</span>
                {activeCertificate.venue && <span>{activeCertificate.venue}</span>}
              </div>
            </div>
            <a className="event-certificate-details__open" href={resolveAssetUrl(activeCertificate.image.src)} target="_blank" rel="noreferrer">
              Open certificate <ExternalLink size={14} />
            </a>
          </article>
        )}
      </section>
      <AssetPrompt title="More event photographs" body="Additional genuine event photographs can be added later. Recommended formats: JPG, PNG, WEBP, or PDF." />
    </PageFrame>
  )
}

function CommunityPage({ content }: { content: PortfolioContent }) {
  return (
    <PageFrame index="08" eyebrow="COMMUNITY" title="Building alongside the community." intro="Communities and teams I contribute to.">
      <div className="community-profiles">
        {content.communities.map((community) => (
          <article className="community-profile" key={community.name}>
            <img className="community-profile__image" src={community.image.src} alt={community.image.alt} loading="lazy" />
            <div className="community-profile__content">
              <span className="eyebrow">COMMUNITY / {community.role.toUpperCase()}</span>
              <h2>{community.name}</h2>
              <p>{community.description}</p>
              <div className="community-profile__links">
                {community.links.map((link) => (
                  <a key={link.label} href={link.url} target="_blank" rel="noreferrer">
                    {link.label} <ExternalLink size={13} />
                  </a>
                ))}
              </div>
            </div>
          </article>
        ))}
        {content.communities.map((community) => community.about ? (
          <section className="community-about" key={`${community.name}-about`}>
            <div className="community-about__overview">
              <span className="eyebrow">ABOUT THE COMMUNITY</span>
              <h2>{community.name}</h2>
              {community.about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <div className="community-about__focus">
              <span className="eyebrow">WHAT WE DO</span>
              <ul>
                {community.about.focusAreas.map((area) => <li key={area}>{area}</li>)}
              </ul>
            </div>
            <div className="community-about__mission">
              <span className="eyebrow">OUR MISSION</span>
              <p>{community.about.mission}</p>
              <strong>{community.about.tagline}</strong>
            </div>
          </section>
        ) : null)}
      </div>
    </PageFrame>
  )
}

function EducationPage({ content }: { content: PortfolioContent }) {
  const { education } = content
  return (
    <PageFrame index="09" eyebrow="EDUCATION" title="Academic details, ready to be completed." intro="The supplied college, department, and study range are included. Degree details and an exact expected graduation year remain to be confirmed.">
      <div className="education-card">
        <span className="eyebrow">ACADEMIC DETAILS</span>
        <h2>{education.college}</h2>
        <p>Degree details and exact study dates can be added when confirmed.</p>
        <div className="education-fields">
          {[
            ['College name', education.college],
            ['Degree', education.degree],
            ['Department', education.department],
            ['Study period', education.studyPeriod],
            ['Expected graduation', education.expectedGraduation],
          ].map(([field, value]) => <div className="education-field" key={field}><span>{field}</span><strong>{value}</strong></div>)}
        </div>
      </div>
      <AssetPrompt title="Education imagery" body="A college logo or campus image can be added later. Upload only images you have permission to use." />
    </PageFrame>
  )
}

function ContactPage({ content }: { content: PortfolioContent }) {
  const [submitting, setSubmitting] = useState(false)
  const [statusNote, setStatusNote] = useState<{ kind: 'idle' | 'sent' | 'error'; text: string }>({
    kind: 'idle',
    text: supabaseClient
      ? 'Messages are delivered directly to the portfolio inbox in Supabase.'
      : 'Submit opens your default email application with a draft; no message is sent or stored by this site.',
  })

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get('name') ?? '').trim()
    const email = String(formData.get('email') ?? '').trim()
    const subject = String(formData.get('subject') ?? '').trim()
    const message = String(formData.get('message') ?? '').trim()

    if (!supabaseClient) {
      const body = [`Name: ${name}`, `Email: ${email}`, '', message].join('\n')
      window.location.href = `mailto:${content.professionalEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      setStatusNote({ kind: 'sent', text: 'Your default email application should open with a draft.' })
      return
    }

    setSubmitting(true)
    const { error } = await supabaseClient
      .from('contact_messages')
      .insert({ name, email, subject, message })
    setSubmitting(false)

    if (error) {
      setStatusNote({
        kind: 'error',
        text: `Could not send message (${error.message}). You can email ${content.professionalEmail} directly.`,
      })
      return
    }

    form.reset()
    setStatusNote({ kind: 'sent', text: 'Message received! Thank you for reaching out.' })
  }

  return (
    <PageFrame index="10" eyebrow="CONTACT" title="Good security starts with a conversation." intro="For opportunities, collaboration, or a conversation about practical security learning, connect through the profiles below.">
      <div className="contact-grid">
        <div className="contact-aside">
          <span className="eyebrow">FIND ME ELSEWHERE</span>
          <a className="contact-link" href={content.githubUrl} target="_blank" rel="noreferrer"><Code /> <span>GitHub<small>{content.githubUrl.replace(/^https?:\/\//, '')}</small></span><ArrowUpRight size={17} /></a>
          <a className="contact-link" href={content.linkedinUrl} target="_blank" rel="noreferrer"><Network /> <span>LinkedIn<small>{content.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '')}</small></span><ArrowUpRight size={17} /></a>
          <a className="contact-link" href={content.mediumUrl} target="_blank" rel="noreferrer"><ExternalLink /> <span>Medium<small>{content.mediumUrl.replace(/^https?:\/\//, '')}</small></span><ArrowUpRight size={17} /></a>
          <a className="contact-link" href={content.portfolioUrl} target="_blank" rel="noreferrer"><ExternalLink /> <span>Portfolio<small>{content.portfolioUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}</small></span><ArrowUpRight size={17} /></a>
          <a className="contact-link email-contact" href={`mailto:${content.professionalEmail}`}><Mail /> <span>Email<small>{content.professionalEmail}</small></span><ArrowUpRight size={17} /></a>
        </div>
        <form className="contact-form" onSubmit={(e) => void handleSubmit(e)}>
          <span className="eyebrow">SEND A MESSAGE</span>
          <label>Name<input name="name" autoComplete="name" maxLength={120} required /></label>
          <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          <label>Subject<input name="subject" maxLength={200} required /></label>
          <label>Message<textarea name="message" rows={5} maxLength={5000} required /></label>
          <StarBorder className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Sending…' : 'Submit message'} <ArrowUpRight size={16} />
          </StarBorder>
          <p className={`form-note${statusNote.kind === 'error' ? ' is-error' : statusNote.kind === 'sent' ? ' is-success' : ''}`} role="status">
            {statusNote.text}
          </p>
        </form>
      </div>
    </PageFrame>
  )
}

function AdminSetupPage() {
  return (
    <PageFrame index="CMS" eyebrow="CONTENT MANAGEMENT" title="Manage the portfolio." intro="Sign in to edit structured portfolio content, upload media, review visitor inquiries, and restore revisions.">
      <Suspense fallback={<p className="cms-empty">Loading CMS workspace…</p>}>
        <AdminContentEditor />
      </Suspense>
    </PageFrame>
  )
}

function NotFoundPage() {
  return <PageFrame index="404" eyebrow="NOT FOUND" title="This path doesn’t exist." intro="The page may have moved or the URL may be incorrect."><StarBorder as={Link} className="button button-primary" to="/">Return home <ArrowRight size={16} /></StarBorder></PageFrame>
}

function PageFrame({ index, eyebrow, title, intro, children }: { index: string; eyebrow: string; title: string; intro: string; children?: ReactNode }) {
  return (
    <div className="page-frame">
      <div className="page-hero">
        <div className="page-hero-index">{index} <span>/ AKASH M</span></div>
        <span className="eyebrow page-eyebrow">{eyebrow}</span>
        <ScrollFloat as="h1" textClassName="page-float-text" containerClassName="page-float" splitBy="chars">{title}</ScrollFloat>
        <p>{intro}</p>
      </div>
      <div className="page-content">{children}</div>
    </div>
  )
}

function SectionHeading({ index, eyebrow, title, action }: { index: string; eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <div className="section-heading">
      <div className="section-heading-main"><span className="section-index">{index}</span><div><span className="eyebrow">{eyebrow}</span><ScrollFloat textClassName="section-float-text" containerClassName="section-float" splitBy="chars">{title}</ScrollFloat></div></div>
      {action}
    </div>
  )
}

function Principle({ number, title, text }: { number: string; title: string; text: string }) {
  return <article className="principle"><span className="eyebrow">{number} / PRINCIPLE</span><h3>{title}</h3><p>{text}</p></article>
}

function AssetPrompt({ title, body }: { title: string; body: string }) {
  return (
    <aside className="asset-prompt">
      <div className="asset-prompt-icon"><ArrowUpRight size={17} /></div>
      <div><span className="eyebrow">MEDIA / OPTIONAL FOR NOW</span><h3>{title}</h3><p>{body}</p></div>
    </aside>
  )
}

function Terminal() {
  const lines = [
    'Initializing Akash Portfolio...',
    'Loading Active Directory Security...',
    'Initializing Network Analysis...',
    'Loading Penetration Testing Projects...',
    'System Ready.',
  ]
  return (
    <div className="terminal" aria-label="Decorative portfolio initialization animation">
      <div className="terminal-header"><span /><span /><span /><small>AKASH / SYSTEM</small></div>
      <div className="terminal-body">{lines.map((line, index) => <p key={line} style={{ animationDelay: `${index * 0.6}s` }}><i>&gt;</i> {line}</p>)}</div>
    </div>
  )
}

function Footer({ githubUrl }: { githubUrl: string }) {
  return (
    <footer className="site-footer">
      <span className="footer-note">BUILT WITH CURIOSITY / CONTENT SUBJECT TO VERIFICATION</span>
      <div className="footer-links"><Link to="/contact">Contact</Link><Link to="/admin">Content setup</Link><a href={githubUrl} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a></div>
    </footer>
  )
}

export default App
