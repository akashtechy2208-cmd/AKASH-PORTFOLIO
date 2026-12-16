export type Internship = {
  slug: string
  name: string
  role: string
  duration: string
  summary: string
  responsibilities: string[]
  tools: string[]
  learning: string
  certificate?: {
    src: string
    label: string
    kind: 'image' | 'pdf'
  }
}

export type Project = {
  slug: string
  title: string
  summary: string
  tools: string[]
  details: string[]
  result?: string
  image?: {
    src: string
    alt: string
  }
  images?: {
    src: string
    alt: string
  }[]
  video?: {
    src: string
    title: string
  }
  report?: {
    src: string
    title: string
  }
  repoUrl?: string
  demoUrl?: string
}

export type AchievementImage = { src: string; alt: string; caption: string; orientation?: string }
export type SkillCategory = { title: string; items: string[] }
export type Certification = {
  title: string
  issuer: string
  issued: string
  credential: string
  skills: string[]
  image?: {
    src: string
    alt: string
  }
}
export type PortfolioEvent = { title: string; detail: string; venue: string; date: string }
export type EventCertificate = {
  title: string
  detail: string
  organizer: string
  venue?: string
  date: string
  image: { src: string; alt: string }
}
export type CommunityContribution = {
  name: string
  role: string
  description: string
  about?: {
    paragraphs: string[]
    focusAreas: string[]
    mission: string
    tagline: string
  }
  image: { src: string; alt: string }
  links: { label: string; url: string }[]
}
export type Education = {
  college: string
  degree: string
  department: string
  studyPeriod: string
  expectedGraduation: string
}

export type Achievement = {
  title: string
  award: string
  detail: string
  organizer: string
  date: string
  images: AchievementImage[]
  mediaSize?: 'medium'
  achievementPage?: { title: string; images: AchievementImage[] }
  links?: { label: string; url: string }[]
}

export type PortfolioContent = {
  skills: SkillCategory[]
  internships: Internship[]
  projects: Project[]
  certifications: Certification[]
  achievements: Achievement[]
  events: PortfolioEvent[]
  communities: CommunityContribution[]
  technologyLogos: string[]
  githubUrl: string
  linkedinUrl: string
  mediumUrl: string
  portfolioUrl: string
  professionalEmail: string
  resumeUrl?: string
  heroImage?: {
    src: string
    alt: string
  }
  education: Education
}

export const navigation = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Skills', to: '/skills' },
  { label: 'Internships', to: '/internships' },
  { label: 'Projects', to: '/projects' },
  { label: 'Certifications', to: '/certifications' },
  { label: 'Achievements', to: '/achievements' },
  { label: 'Community', to: '/community' },
  { label: 'Events', to: '/events' },
  { label: 'Education', to: '/education' },
  { label: 'Contact', to: '/contact' },
]

export let skills: SkillCategory[] = [
  {
    title: 'Active Directory & Windows Security',
    items: ['BloodHound', 'SharpHound', 'PowerView', 'NetExec', 'CrackMapExec', 'Kerbrute', 'Impacket', 'Rubeus', 'Mimikatz', 'Evil-WinRM'],
  },
  {
    title: 'Penetration Testing',
    items: ['Nmap', 'Burp Suite', 'Metasploit Framework', 'Hashcat', 'OWASP ZAP', 'WebGoat'],
  },
  {
    title: 'Network Security & Analysis',
    items: ['Wireshark', 'Responder', 'enum4linux-ng', 'SMBClient', 'rpcclient'],
  },
  { title: 'Blue Team & Monitoring', items: ['Wazuh', 'Snort'] },
  { title: 'Programming & Development', items: ['Python', 'PowerShell (Basic)', 'C (Basic)', 'Arduino IDE'] },
  { title: 'Operating Systems & Virtualization', items: ['Kali Linux', 'Ubuntu', 'Windows Server', 'VMware', 'VirtualBox'] },
  { title: 'IoT & Embedded Systems', items: ['ESP32', 'ESP8266', 'NodeMCU', 'Blynk Cloud', 'SSD1306 OLED'] },
]

export let internships: Internship[] = [
  {
    slug: 'redynox',
    name: 'REDYNOX',
    role: 'Cyber Security Intern',
    duration: '21 June 2026 – 20 July 2026',
    summary: 'Network traffic analysis and web application security testing, with a focus on documenting observations and defensive configuration.',
    responsibilities: [
      'Analysed network traffic using Wireshark.',
      'Tested web application security using OWASP ZAP and WebGoat.',
      'Studied SQL injection, XSS, and CSRF in a controlled environment.',
      'Configured Windows Defender Firewall and documented security observations.',
    ],
    tools: ['OWASP ZAP 2.17.0', 'WebGoat', 'Wireshark', 'Windows Defender Firewall'],
    learning: 'Built practical familiarity with traffic inspection, common web security issues, and clear security documentation.',
    certificate: {
      src: '/internships/readynox-certificate.jpeg',
      label: 'Redynox internship certificate',
      kind: 'image',
    },
  },
  {
    slug: 'shadowfox',
    name: 'SHADOWFOX',
    role: 'Cyber Security Intern',
    duration: '1 November 2025 – 30 November 2025',
    summary: 'Hands-on security exercises spanning network reconnaissance, traffic analysis, encryption, and controlled lab testing.',
    responsibilities: [
      'Practised port scanning, directory enumeration, and controlled brute-force testing.',
      'Analysed insecure HTTP traffic and practised password hash cracking.',
      'Used VeraCrypt for file encryption and PE Explorer to identify entry points.',
      'Tested lab payloads with Metasploit and analysed Wi-Fi handshakes.',
    ],
    tools: ['Nmap', 'Wireshark', 'Kali Linux', 'Metasploit', 'VeraCrypt', 'PE Explorer'],
    learning: 'Developed a structured approach to lab-based assessment and interpreting network and binary artefacts.',
    certificate: {
      src: '/internships/shadowfox-certificate.png',
      label: 'ShadowFox internship certificate',
      kind: 'image',
    },
  },
  {
    slug: 'future-interns',
    name: 'FUTURE INTERNS',
    role: 'Cyber Security Intern',
    duration: 'March 2026 – April 2026',
    summary: 'Practical work in intrusion detection concepts, packet analysis, and small Python security utilities.',
    responsibilities: [
      'Worked with IDS configuration and threat detection concepts.',
      'Developed a Python-based packet sniffer.',
      'Created a phishing email detector.',
      'Performed network packet analysis and security documentation.',
    ],
    tools: ['Python', 'IDS', 'Network Packet Analysis', 'Cybersecurity'],
    learning: 'Strengthened the connection between network telemetry, detection ideas, and practical Python tooling.',
    certificate: {
      src: '/internships/future-interns-certificate.jpeg',
      label: 'Future Interns internship certificate',
      kind: 'image',
    },
  },
  {
    slug: 'codealpha',
    name: 'CODEALPHA',
    role: 'Cyber Security Intern',
    duration: '20 July 2026 – 20 August 2026',
    summary: 'An internship focused on applying cybersecurity concepts through monitoring and lightweight analysis projects.',
    responsibilities: [
      'Explored intrusion detection and security monitoring configuration.',
      'Built a Python packet sniffer to capture and analyse network traffic.',
      'Created a phishing email detector to support security awareness.',
    ],
    tools: ['Python', 'IDS', 'Network Packet Analysis', 'Cybersecurity'],
    learning: 'Strengthened practical cybersecurity skills and explored how security concepts apply to real-world scenarios.',
    certificate: {
      src: '/internships/codealpha-certificate.png',
      label: 'CodeAlpha internship certificate',
      kind: 'image',
    },
  },
]

export let projects: Project[] = [
  {
    slug: 'ad-pentesting-lab',
    title: 'Active Directory Penetration Testing Lab',
    summary: 'A hands-on lab focused on Windows domain security, enumeration, authentication mechanisms, attack paths, and privilege escalation concepts.',
    tools: ['Active Directory', 'BloodHound', 'NetExec', 'PowerView', 'Impacket', 'Responder'],
    image: {
      src: '/images/active-directory-pentesting-lab.png',
      alt: 'Active Directory Users and Computers showing the PENTEST.local lab domain',
    },
    details: [
      'Performed BloodHound and NetExec domain enumeration in a controlled lab.',
      'Used PowerView for domain information gathering.',
      'Practised Kerberoasting and AS-REP Roasting concepts.',
      'Explored NTLM relay testing with Responder and ntlmrelayx.',
      'Reviewed Evil-WinRM remote administration and Mimikatz privilege escalation concepts.',
    ],
  },
  {
    slug: 'ad-ids',
    title: 'AD SENTINAL',
    summary: 'A security monitoring project integrating Wazuh and Snort to support intrusion detection in an Active Directory environment.',
    tools: ['Wazuh', 'Snort', 'Active Directory'],
    image: {
      src: '/images/ad-sentinel-wazuh.png',
      alt: 'Wazuh dashboard showing Active Directory agent status and security event details',
    },
    images: [
      {
        src: '/images/ad-sentinel-wazuh.png',
        alt: 'Wazuh dashboard showing Active Directory agent status and security event details',
      },
      {
        src: '/images/ad-sentinel-nmap.png',
        alt: 'Nmap scan results for Active Directory network hosts and open services',
      },
    ],
    details: ['Integrated Wazuh and Snort.', 'Reviewed security monitoring and intrusion detection observations.'],
    result: 'Implemented scope: Wazuh integration, Snort integration, security monitoring, intrusion detection, and dashboard observations.',
  },
  {
    slug: 'iot-honeypot',
    title: 'ESP32-Based IoT Honeypot with Attack Detection',
    summary: 'An IoT security project that simulates a device environment to observe suspicious interactions and detect potentially malicious activity.',
    tools: ['ESP32', 'Blynk Cloud', 'IoT Security'],
    image: {
      src: '/images/iot-honeypot-esp32.jpeg',
      alt: 'ESP32 development board used in the IoT honeypot project',
    },
    repoUrl: 'https://github.com/Akash-iot/IOT-HONEYPOT.git',
    details: [
      'Created a simulated IoT web interface with user and admin login and device configuration pages.',
      'Monitored suspicious connections, SQL injection attempts, and failed logins.',
      'Added suspicious IP blocking and Blynk Cloud real-time alerts.',
    ],
  },
  {
    slug: 'waveshield',
    title: 'WAVESHIELD – ESP8266-Based Wi-Fi Monitoring Tool',
    summary: 'An embedded project for observing nearby wireless networks and displaying channel information on a compact OLED interface.',
    tools: ['ESP8266', 'NodeMCU', 'Arduino IDE', 'SSD1306 OLED', 'nRF24', 'Embedded C/C++'],
    repoUrl: 'https://github.com/Akash-iot/WAVE-SHIELD.git',
    images: [
      {
        src: '/images/waveshield-hardware-1.jpeg',
        alt: 'WAVESHIELD hardware assembly with ESP8266 and OLED display',
      },
      {
        src: '/images/waveshield-hardware-2.jpeg',
        alt: 'WAVESHIELD breadboard wiring and wireless modules',
      },
      {
        src: '/images/waveshield-hardware-3.png',
        alt: 'WAVESHIELD assembled prototype displaying wireless network information',
      },
    ],
    details: [
      'Built around a NodeMCU ESP8266 V3, 0.96-inch SSD1306 I2C OLED, three physical buttons, and two nRF24 modules.',
      'Includes Wi-Fi network scanning, wireless network observation, and channel information.',
      'Provides interactive navigation, an intro animation, and a live monitoring display.',
    ],
  },
  {
    slug: 'api-security',
    title: 'API Security Risk Analysis',
    summary: 'An API security assessment focused on identifying risks and understanding authentication and authorization weaknesses.',
    tools: ['Postman', 'JWT', 'OAuth', 'API Security Testing'],
    image: {
      src: '/images/api-security-assessment.png',
      alt: 'Postman API security assessment showing the JSONPlaceholder users endpoint',
    },
    report: {
      src: '/api-security-assessment-report.pdf',
      title: 'API Security Assessment Report',
    },
    repoUrl: 'https://github.com/Akash-iot/API-TESTING-REPORT.git',
    details: ['Reviewed API security risks and authentication and authorization considerations.'],
  },
  {
    slug: 'web-vulnerability-assessment',
    title: 'Web Vulnerability Assessment',
    summary: 'A web security assessment involving vulnerability identification, analysis, documentation, and recommendations.',
    tools: ['OWASP ZAP', 'WebGoat', 'Web Security Testing'],
    image: {
      src: '/images/web-security-internship-report.png',
      alt: 'Cover page of the Cyber Security Internship Report on web application and network security',
    },
    report: {
      src: '/web-security-assessment-report.pdf',
      title: 'Cyber Security Internship Report: Web Application and Network Security',
    },
    repoUrl: 'https://github.com/Akash-iot/NETWORK-SECURITY-WEB-APPLICATION-SECURITY-REPORT.git',
    details: ['Reviewed anti-CSRF protections, content security policy, clickjacking, cookie security, and X-Powered-By information disclosure.'],
    result: '14 findings reported: 28.6% medium, 35.7% low, and 35.7% informational.',
  },
]

export let certifications: Certification[] = [
  {
    title: 'Learn Ethical Hacking From Scratch 2024',
    issuer: 'Udemy — Zaid Sabih / z Security',
    issued: '15 June 2024',
    credential: 'UC-fadb9b95-d8c6-4d63-b14c-fe39be1c59a1',
    skills: ['Ethical hacking'],
    image: {
      src: '/images/udemy-ethical-hacking-certificate.png',
      alt: 'Udemy certificate for Learn Ethical Hacking From Scratch 2024, issued to Akash M',
    },
  },
  {
    title: 'Certified Cyber Security Analyst (C3SA)',
    issuer: 'Cyberwarfare Labs (CWL)',
    issued: '11 November 2026',
    credential: 'C3SA-6af4ae5b206a82a158460015',
    skills: [] as string[],
    image: {
      src: '/images/cwl-c3sa-certificate.png',
      alt: 'Cyberwarfare Labs Certified Cyber Security Analyst certificate issued to Akash M',
    },
  },
  {
    title: 'Junior Cybersecurity Analyst Career Path',
    issuer: 'Cisco Networking Academy',
    issued: '7 April 2025',
    credential: 'Student-Level Credential',
    skills: ['Cybersecurity controls', 'Network and system threat mitigation', 'Vulnerability assessment', 'Risk assessment', 'Incident response'],
    image: {
      src: '/images/cisco-junior-cybersecurity-certificate.png',
      alt: 'Cisco Networking Academy Junior Cybersecurity Analyst Career Path certificate issued to Akash M',
    },
  },
]

export let achievements: Achievement[] = [
  {
    title: 'SIMATS Hackathon',
    award: 'Third Place – National Hackathon',
    detail: 'Presented the AD SENTINAL project at INNOV-CSE 2026 and received a ₹2,000 cash prize.',
    organizer: 'SIMATS Engineering, Saveetha Institute of Medical and Technical Sciences, Chennai',
    date: '22 August 2026',
    images: [
      {
        src: '/images/simats-hackathon-presentation.jpeg',
        alt: 'Akash presenting his Active Directory project at a podium during the SIMATS Hackathon',
        caption: 'Presenting the AD SENTINAL project at the SIMATS Engineering hackathon.',
      },
      {
        src: '/images/simats-hackathon-certificate.jpeg',
        alt: 'SIMATS Engineering certificate awarding third place at INNOV-CSE 2026',
        caption: 'Third Place certificate for INNOV-CSE 2026, held at SIMATS Engineering on 22 August 2026.',
        orientation: 'rotated-landscape',
      },
    ],
  },
  {
    title: "SCIMIT '26 Mega Project Contest",
    award: 'Consolation Prize — 16th Project EXPO',
    detail: "Won the Consolation Prize in the 16th Project EXPO during the National Science Day Celebration SCIMIT '26 Mega Project Contest.",
    organizer: 'Manakula Vinayagar Institute of Technology, Puducherry',
    date: '28 February 2026',
    images: [
      {
        src: '/images/scimit-26-project-expo-certificate.png',
        alt: "Certificate of Appreciation for Akash M's participation in the SCIMIT '26 16th Project EXPO",
        caption: "Certificate of Appreciation for the 16th Project EXPO at SCIMIT '26, held on 28 February 2026.",
        orientation: 'landscape',
      },
    ],
  },
  {
    title: "CYKRYPT'26",
    award: 'Second Prize – Capture The Flag',
    detail: 'National Conference on Next-Generation Cyber Security.',
    organizer: 'Department of CSE (Cyber Security), Arunai Engineering College, Tiruvannamalai, Tamil Nadu',
    date: '28 March 2026',
    images: [
      {
        src: '/images/cykrypt-26-certificate.jpeg',
        alt: "CYKRYPT'26 certificate for the Capture The Flag second prize",
        caption: "Second Prize certificate for the Capture The Flag event at CYKRYPT'26, held on 28 March 2026.",
        orientation: 'rotated-landscape',
      },
    ],
  },
  {
    title: 'YOUTH FEST',
    award: 'Second Prize – Paper Presentation',
    detail: 'National Conference on Next-Generation Cyber Security.',
    organizer: 'Organizer details not provided',
    date: 'Date not provided',
    images: [
      {
        src: '/images/youth-fest-award.jpeg',
        alt: 'Award ceremony on the Puduvai Youth Fest 2026 stage',
        caption: 'Award-stage moment at Puduvai Youth Fest 2026.',
        orientation: 'landscape',
      },
    ],
  },
  {
    title: "YUVA'26",
    award: 'Fifth Place – DOOM: THE BREACH CTF',
    detail: 'TEAM BOT secured fifth place, narrowly missing the podium.',
    organizer: 'School of Computing, SRM Institute of Science and Technology, Tiruchirappalli Campus',
    date: '29–30 September 2026',
    images: [
      {
        src: '/images/yuva-26-certificate.jpeg',
        alt: "YUVA'26 participation certificate for DOOM: THE BREACH CTF",
        caption: "Participation certificate for DOOM: THE BREACH CTF at YUVA'26.",
        orientation: 'landscape',
      },
      {
        src: '/images/yuva-26-leaderboard.jpeg',
        alt: "DOOM: THE BREACH CTF leaderboard showing Team BOT in fifth place",
        caption: 'Leaderboard showing Team BOT in fifth place in DOOM: THE BREACH CTF.',
        orientation: 'portrait',
      },
    ],
  },
]

export let events: PortfolioEvent[] = [
  { title: "SindhanAI'25", detail: 'IoT domain — National Level 24-hour hackathon', venue: 'SRM TRP Engineering College, Tiruchirappalli', date: '2–3 May 2025' },
  { title: 'Innovators Day 2025', detail: 'National Level Mega Project Contest', venue: 'Sri Manakula Vinayagar Engineering College, Puducherry', date: '19 September 2025' },
  { title: 'KrisHCon 2025', detail: 'Paper presentation at a National Level Students Symposium', venue: 'Krishnasamy College of Engineering and Technology', date: '12 April 2025' },
  { title: 'OWASP Coimbatore Chapter Meetup', detail: 'Community meetup', venue: 'Kumaraguru College of Technology, Coimbatore', date: '1 November 2025' },
  { title: 'TechFest 2026', detail: 'One-day National Level Technical Conference', venue: 'JIPMER, Puducherry', date: '22 March 2026' },
  { title: 'Become an Ethical Hacker', detail: 'Training / community event', venue: 'Pentest Mania', date: '19 July 2025' },
  { title: 'TechFest 2025', detail: 'One-day National Level Technical Conference', venue: 'Puducherry Technological University', date: '2 March 2025' },
]

export const eventCertificates: EventCertificate[] = [
  {
    title: "SindhanAI'25",
    detail: 'Certificate of participation in the IoT domain at a National Level 24-hour hackathon.',
    organizer: 'SRM TRP Engineering College',
    venue: 'Tiruchirappalli',
    date: '2–3 May 2025',
    image: {
      src: '/images/event-certificates/sindhanai-25-iot-hackathon.png',
      alt: "SindhanAI'25 certificate of participation for the IoT domain hackathon",
    },
  },
  {
    title: 'Innovators Day 2025',
    detail: 'Certificate from the National Level Mega Project Contest.',
    organizer: 'Sri Manakula Vinayagar Engineering College',
    venue: 'Puducherry',
    date: '19 September 2025',
    image: {
      src: '/images/event-certificates/innovators-day-2025.png',
      alt: 'Innovators Day 2025 National Level Mega Project Contest certificate',
    },
  },
  {
    title: 'KrisHCon 2025',
    detail: 'Paper presentation at a one-day National Level Students Symposium.',
    organizer: 'Department of Science and Humanities',
    venue: 'Krishnasamy College of Engineering and Technology',
    date: '12 April 2025',
    image: {
      src: '/images/event-certificates/krishcon-2025.png',
      alt: 'KrisHCon 2025 certificate for a paper presentation at a National Level Students Symposium',
    },
  },
  {
    title: 'OWASP Coimbatore Chapter Meetup',
    detail: 'Certificate of participation.',
    organizer: 'OWASP Coimbatore Team',
    venue: 'Kumaraguru College of Technology, Coimbatore',
    date: '1 November 2025',
    image: {
      src: '/images/event-certificates/owasp-coimbatore-meetup-2025.png',
      alt: 'Certificate of participation for the OWASP Coimbatore Chapter Meetup',
    },
  },
  {
    title: 'DCG Coimbatore Meetup 2026',
    detail: 'Certificate of participation in a full-day cybersecurity meetup.',
    organizer: 'DCG Coimbatore Team',
    venue: 'Coimbatore Institute of Technology',
    date: '12 December 2026',
    image: {
      src: '/images/event-certificates/dcg-coimbatore-meetup-2026.png',
      alt: 'DCG Coimbatore Meetup 2026 certificate of participation',
    },
  },
  {
    title: 'Become an Ethical Hacker',
    detail: 'Participation certificate for the “Become an Ethical Hacker before you finish your college studies” event.',
    organizer: 'Pentest Mania',
    date: '19 July 2025',
    image: {
      src: '/images/event-certificates/pentest-mania-2025.png',
      alt: 'Pentest Mania certificate for participating in Become an Ethical Hacker',
    },
  },
  {
    title: 'TechFest 2026',
    detail: 'Participation in a one-day National Level Technical Conference in Advancement in Technologies.',
    organizer: 'OCEAN ACADEMY',
    venue: 'Dr. APJ Abdul Kalam Auditorium, JIPMER, Puducherry',
    date: '22 March 2026',
    image: {
      src: '/images/event-certificates/techfest-2026.png',
      alt: 'OCEAN ACADEMY TechFest 2026 certificate of participation',
    },
  },
  {
    title: 'TechFest 2025',
    detail: 'Participation in a one-day National Level Technical Conference in Advancement in Technologies.',
    organizer: 'OCEAN ACADEMY',
    venue: 'Puducherry Technological University',
    date: '2 March 2025',
    image: {
      src: '/images/event-certificates/techfest-2025.png',
      alt: 'OCEAN ACADEMY TechFest 2025 certificate of participation',
    },
  },
]

export let communities: CommunityContribution[] = [
  {
    name: 'Gamkers',
    role: 'Team Contributor',
    description: 'Contributing as a member of the Gamkers team.',
    about: {
      paragraphs: [
        'Gamkers is a cybersecurity and emerging technology brand focused on making security knowledge, tools, and innovation accessible to everyone.',
        'We work across cybersecurity, ethical hacking, AI, cloud computing, and embedded systems, creating practical learning experiences, open-source tools, and technology-driven solutions for students, developers, and security professionals.',
        'Our initiatives include hands-on cybersecurity workshops, Capture the Flag (CTF) challenges, technical research, community-driven learning, and the development of innovative hardware and software tools. Through projects like GhostChip and our open-source initiatives, we explore how technology can make security testing, experimentation, and learning more accessible.',
        'At Gamkers, we believe cybersecurity education should go beyond theory. We encourage people to experiment, build, research, and develop real-world skills through practical experience and collaboration.',
      ],
      focusAreas: [
        'Cybersecurity Education & Ethical Hacking',
        'Security Research & Open-Source Tools',
        'AI and Emerging Technology',
        'Hardware Security & Embedded Systems',
        'Hands-on Workshops, CTFs & Community Initiatives',
        'Developer Tools and Security Innovation',
      ],
      mission: 'Our mission is to empower the next generation of cybersecurity professionals, developers, and technology enthusiasts to learn, build, and innovate.',
      tagline: 'Gamkers — Learn. Build. Secure.',
    },
    image: {
      src: '/images/gamkers-team-contributor.jpeg',
      alt: 'Akash M with fellow Gamkers team members',
    },
    links: [
      { label: 'Website', url: 'https://gamkers.in' },
      { label: 'Instagram', url: 'https://www.instagram.com/gamkers?dmpr=Mm44cTJqZWd6djBr' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/company/gamkers/' },
    ],
  },
]

export let technologyLogos: string[] = [
  'Active Directory', 'BloodHound', 'Wireshark', 'Python', 'Wazuh', 'Snort', 'Nmap', 'ESP32',
]

export let githubUrl = 'https://github.com/Akash-iot'
export let linkedinUrl = 'https://www.linkedin.com/in/akash2201'
export let mediumUrl = 'https://medium.com/@akashmurugansasikala2208'
export let portfolioUrl = 'https://public-eight-sigma-25.vercel.app/'
export let professionalEmail = 'akashtechy2210@gmail.com'
export let education: Education = {
  college: 'Manakula Vinayagar Institute of Technology',
  degree: 'Not provided',
  department: 'Cybersecurity',
  studyPeriod: '2024–2028',
  expectedGraduation: 'Not specified',
}

export const defaultPortfolioContent: PortfolioContent = {
  skills,
  internships,
  projects,
  certifications,
  achievements,
  events,
  communities,
  technologyLogos,
  githubUrl,
  linkedinUrl,
  mediumUrl,
  portfolioUrl,
  professionalEmail,
  education,
}

export function resolveAssetUrl(url: string): string {
  if (!url) return url
  const base = import.meta.env.BASE_URL || '/'
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('#')
  ) {
    return url
  }
  if (base !== '/' && url.startsWith(base)) {
    return url
  }
  if (url.startsWith('/')) {
    return `${base}${url.slice(1)}`
  }
  return url
}

export function resolvePortfolioAssets(content: PortfolioContent): PortfolioContent {
  return {
    ...content,
    resumeUrl: content.resumeUrl ? resolveAssetUrl(content.resumeUrl) : content.resumeUrl,
    heroImage: content.heroImage
      ? { ...content.heroImage, src: resolveAssetUrl(content.heroImage.src) }
      : content.heroImage,
    internships: content.internships.map((item) => ({
      ...item,
      certificate: item.certificate
        ? { ...item.certificate, src: resolveAssetUrl(item.certificate.src) }
        : item.certificate,
    })),
    projects: content.projects.map((project) => ({
      ...project,
      image: project.image ? { ...project.image, src: resolveAssetUrl(project.image.src) } : project.image,
      images: project.images?.map((img) => ({ ...img, src: resolveAssetUrl(img.src) })),
      video: project.video ? { ...project.video, src: resolveAssetUrl(project.video.src) } : project.video,
      report: project.report ? { ...project.report, src: resolveAssetUrl(project.report.src) } : project.report,
    })),
    certifications: content.certifications.map((cert) => ({
      ...cert,
      image: cert.image ? { ...cert.image, src: resolveAssetUrl(cert.image.src) } : cert.image,
    })),
    achievements: content.achievements.map((achievement) => ({
      ...achievement,
      images: achievement.images.map((img) => ({ ...img, src: resolveAssetUrl(img.src) })),
      achievementPage: achievement.achievementPage
        ? {
            ...achievement.achievementPage,
            images: achievement.achievementPage.images.map((img) => ({ ...img, src: resolveAssetUrl(img.src) })),
          }
        : achievement.achievementPage,
    })),
    communities: content.communities.map((community) => ({
      ...community,
      image: { ...community.image, src: resolveAssetUrl(community.image.src) },
    })),
  }
}

export function applyPortfolioContent(content: PortfolioContent) {
  skills = content.skills
  internships = content.internships
  projects = content.projects
  certifications = content.certifications
  achievements = content.achievements
  events = content.events
  communities = content.communities
  technologyLogos = content.technologyLogos
  githubUrl = content.githubUrl
  linkedinUrl = content.linkedinUrl
  mediumUrl = content.mediumUrl
  portfolioUrl = content.portfolioUrl
  professionalEmail = content.professionalEmail
  education = content.education
}
