import coreCertImg from '../assets/certs/core.jpg'
import mcbtaCertImg from '../assets/certs/mcbta.jpg'
import socL1CertImg from '../assets/certs/soc-l1.jpg'

/**
 * Single source of truth for everything on the site.
 * Edit the values below — no component changes required.
 */

export const profile = {
  name: 'Anmol Singh Chhetri',
  firstName: 'Anmol Singh',
  lastName: 'Chhetri',
  eyebrow: "Hello, I'm",
  badge: 'Blue Team Security Analyst',
  role: 'Security Analyst · Blue Team Operations & Threat Detection',
  email: 'anmolsinghchetri34@gmail.com',
  domain: 'anmolsinghchhetri.com.np',
  github: 'https://github.com/anmol-chhetri-G',
  linkedin: 'https://www.linkedin.com/in/anmol-chhetri-01408833a/',
  currently: {
    label: 'Current Focus',
    line1: 'Blue Team & SOC Operations',
    tools: ['Splunk', 'Elastic', 'Wazuh'],
  },
  metrics: [
    { value: '<10ms', label: 'packet detection' },
    { value: '−40%', label: 'false positives' },
    { value: '3', label: 'SIEM platforms' },
  ],
  summary:
    'Investigating SIEM alerts, tuning detection rules, and writing custom tools for packet and endpoint visibility.',
  aboutSimple:
    'I’m an Ethical Hacking and Cybersecurity undergraduate who prefers writing packet inspectors, Linux input monitors, and detection rules from scratch rather than treating security tools as black boxes.',
  aboutChips: ['Softwarica · Coventry BSc', 'HackAstra #12 Finalist', 'TryHackMe & HTB'],
  education: [
    {
      title: 'BSc (Hons) Ethical Hacking and Cybersecurity',
      place: 'Softwarica College of IT and E-Commerce / Coventry University',
      period: '2024 – Present',
    },
    {
      title: 'High School',
      place: 'Adarsh Madhyamik Vidhyalaya, Nepalgunj',
      period: '2022 – 2024',
    },
  ],
  experience: [
    {
      role: 'Security Analyst',
      org: 'Oasis Infobyte',
      type: 'Internship (1 mo)',
      period: 'Dec 2026 – Present',
      location: 'Remote',
      current: true,
      points: [
        {
          lead: 'Security Analyst Fellowship (Ref: OIB/D2/IP10344)',
          text: 'Selected for Oasis Infobyte’s 1-month Security Analyst internship, focused on hands-on application of security concepts and applied defensive project work.',
        },
      ],
      tags: ['Security Analysis', 'Applied Defense', 'Hands-On Projects', 'OIB/D2/IP10344'],
    },
    {
      role: 'Security Analyst',
      org: 'Cybanext Technologies',
      type: 'Internship',
      period: 'Aug 2026 – Nov 2026',
      location: 'Remote',
      current: false,
      points: [
        {
          lead: 'SIEM Alert Triage & Incident Analysis',
          text: 'Triaged security alerts and investigated incidents across Splunk, Elastic, and Wazuh to identify root causes and mitigate active threats in real time.',
        },
        {
          lead: 'Network & System Log Monitoring',
          text: 'Monitored network traffic and host logs to detect unauthorized access, anomalous behavior, and potential breaches for rapid event response.',
        },
        {
          lead: 'Reconnaissance & Vulnerability Assessment',
          text: 'Applied network reconnaissance and web vulnerability assessment methods to identify system weaknesses and strengthen defensive security posture.',
        },
        {
          lead: 'Detection Rule Tuning & Blue Team Ops',
          text: 'Refined SIEM detection rules and collaborated on Blue Team operations, backed by practical defensive labs on TryHackMe and Hack The Box.',
        },
      ],
      tags: [
        'Splunk',
        'Elastic',
        'Wazuh',
        'Incident Triage',
        'Traffic & Log Analysis',
        'Web & Network Assessment',
        'Rule Tuning',
      ],
    },
    {
      role: 'Security Researcher',
      org: 'Independent Defensive Research',
      type: 'Self-employed',
      period: 'Aug 2026 – Present',
      location: 'Remote',
      current: true,
      points: [
        {
          lead: 'Defensive Telemetry & Tooling',
          text: 'Independent research across raw-socket detection engineering, API security assessment, and web exposure hardening.',
        },
      ],
      tags: ['Python', 'Rust', 'C', 'Detection Engineering', 'API Security'],
    },
  ],
  skills: [
    {
      label: 'SIEM & Blue Team Ops',
      category: 'defensive',
      items: ['Splunk', 'Elastic', 'Wazuh', 'TheHive', 'Alert Triage', 'Rule Tuning'],
    },
    {
      label: 'Telemetry & Security Code',
      category: 'systems',
      items: ['Python', 'C', 'Rust', 'Bash', 'PowerShell'],
    },
    {
      label: 'Network Defense',
      category: 'network',
      items: ['TCP/IP', 'Raw Sockets', 'Traffic Analysis', 'Subnetting', 'SSH', 'Ports & Protocols'],
    },
    {
      label: 'Endpoint & Platforms',
      category: 'systems',
      items: ['Linux', 'Windows', '/dev/input', 'Wayland & X11', 'TryHackMe', 'Hack The Box'],
    },
  ],
  certs: [
    {
      code: 'MCBTA',
      name: 'Multi-Cloud Blue Team Analyst',
      issuer: 'CyberWarfare Labs',
      date: 'Sep 2026 · Verified',
      credentialId: '6aa1e361…ec7f',
      image: mcbtaCertImg,
      theme: 'navy-gold',
      url: 'https://labs.cyberwarfare.live/credential/achievement/6aa1e361ce6365c3b488ec7f',
    },
    {
      code: 'SOC L1',
      name: 'SOC Analyst Level 1',
      issuer: 'InfoSecLabs',
      date: 'Sep 2026 · Verified',
      credentialId: 'CERT-2026-3-7557',
      image: socL1CertImg,
      theme: 'gold-slate',
      url: 'https://infoseclabs.io/verify?id=CERT-2026-3-7557-MX26JD',
    },
    {
      code: 'CORE',
      name: 'Certified Cybersecurity Foundations',
      issuer: 'Hackviser',
      date: 'Aug 2026 · Verified',
      credentialId: 'HV-CORE-FVU4PC3K',
      image: coreCertImg,
      theme: 'emerald-dark',
      url: 'https://hackviser.com/verify?id=HV-CORE-FVU4PC3K',
    },
    {
      code: 'CRTOM',
      name: 'Red Team Operations Manager',
      issuer: 'Credentialed Training',
      date: 'Adversary TTPs',
      credentialId: 'CRTOM',
      theme: 'gold-slate',
      url: '',
    },
    {
      code: 'CAPIJ',
      name: 'Certified API Hacking Junior',
      issuer: 'API Security',
      date: 'OWASP API',
      credentialId: 'CAPIJ',
      theme: 'navy-gold',
      url: '',
    },
    {
      code: 'TOP 12',
      name: 'HackAstra Finalist — Ranked 12th',
      issuer: 'National Cybersecurity CTF',
      date: 'Finalist · #12',
      credentialId: 'HACKASTRA-12',
      theme: 'emerald-dark',
      url: '',
    },
  ],
  projects: [
    {
      slug: 'network-ids',
      category: 'network',
      metric: '<10ms latency · −40% FP',
      title: 'Network Intrusion Detection System',
      blurb:
        'Real-time Python IDS for TCP/IP traffic monitoring with signature-based analysis and sliding-window alert correlation.',
      description:
        'Built a raw-socket TCP/IP packet inspection engine in Python that continuously evaluates live frames against stateful port-scan, SYN-flood, and SSH brute-force signatures while correlating repeated probes to suppress noisy duplicate alerts.',
      tags: ['Python', 'TCP/IP', 'Raw Sockets', 'Blue Team IDS'],
      repo: 'https://github.com/anmol-chhetri-G/python-intrusion-detection-system',
      architecture: [
        { step: '01 · Capture', detail: 'AF_PACKET raw socket sniffs Ethernet/IPv4/TCP headers' },
        { step: '02 · Decode', detail: 'Zero-copy struct unpacking extracts flags, src/dst ports & rates' },
        { step: '03 · Correlate', detail: 'Sliding window groups burst probes (−40% false positives)' },
        { step: '04 · Alert', detail: 'Structured event emitted to SIEM console in <10ms' },
      ],
      snippetTitle: 'ids/correlator.py — Sliding-window SYN probe detector',
      snippet: `def inspect_tcp_frame(src_ip: str, dst_port: int, flags: int, now: float) -> Alert | None:
    if flags & SYN_FLAG and not (flags & ACK_FLAG):
        window = probe_buckets[src_ip]
        window.append((dst_port, now))
        prune_older_than(window, now - WINDOW_SECS)
        unique_ports = {port for port, _ in window}
        if len(unique_ports) >= SCAN_THRESHOLD:
            return Alert("PORT_SCAN_SYN_BURST", src_ip, len(unique_ports))
    return None`,
      results: [
        'Sub-10ms per-packet inspection latency across TCP/IP probe bursts',
        '40% reduction in false-positive alert volume via sliding-window correlation',
        'Automated identification of SYN sweeps and credential brute-force loops',
      ],
    },
    {
      slug: 'steganography',
      category: 'crypto',
      metric: '1–4 bpp · CRC32 verified',
      title: 'LSB Steganography Tool',
      blurb:
        'Python utility analyzing covert image embedding, chi-square steganalysis resistance, and CRC32 payload validation.',
      description:
        'Built to study how covert exfiltration channels hide payloads inside images — combining pre-embedding encryption, adaptive 1–4 bits-per-pixel placement based on local image variance, chi-square analysis awareness, and CRC32 integrity verification.',
      tags: ['Python', 'Steganalysis', 'Cryptography', 'CRC32'],
      repo: 'https://github.com/anmol-chhetri-G/steg-doc',
      architecture: [
        { step: '01 · Encrypt', detail: 'Payload compressed and encrypted before bit serialization' },
        { step: '02 · Analyze', detail: 'Pixel complexity mask picks 1–4 LSB depth per region' },
        { step: '03 · Embed', detail: 'Deterministic PRNG scatter reduces chi-square artifacts' },
        { step: '04 · Verify', detail: 'CRC32 header confirms intact payload recovery on decode' },
      ],
      snippetTitle: 'steg/embed.py — Adaptive bit-depth header & CRC32 guard',
      snippet: `def pack_payload(ciphertext: bytes) -> bytes:
    checksum = zlib.crc32(ciphertext) & 0xFFFFFFFF
    header = struct.pack(">II", len(ciphertext), checksum)
    return header + ciphertext

def embed_bits(channel_val: int, bits: int, depth: int) -> int:
    mask = (0xFF << depth) & 0xFF
    return (channel_val & mask) | (bits & ((1 << depth) - 1))`,
      results: [
        'Adaptive 1–4 bpp capacity balancing payload size against visual distortion',
        'Pre-embedding encryption ensures extracted bitstream reveals zero plaintext',
        'CRC32 validation immediately catches carrier truncation or recompression',
      ],
    },
    {
      slug: 'keylogger',
      category: 'systems',
      metric: 'Wayland & X11 · pytest CI',
      title: 'Input-Event Logger (Educational)',
      blurb:
        'Defensive host telemetry lab reading Linux kernel input events (/dev/input) across Wayland and X11 with 1 MiB log rotation.',
      description:
        'Built strictly for Blue Team endpoint telemetry research: inspects how raw keyboard event structs surface under Linux /dev/input via select() multiplexing across Wayland and X11, rotates logs at 1 MiB, and runs under pytest, ruff, and GitHub Actions CI so defenders know what host artifacts to monitor.',
      tags: ['Python', 'Endpoint Telemetry', 'Linux /dev/input', 'Wayland & X11'],
      repo: 'https://github.com/anmol-chhetri-G/Keylogger',
      architecture: [
        { step: '01 · Discover', detail: 'Enumerate active keyboard descriptors under /dev/input/event*' },
        { step: '02 · Multiplex', detail: 'select() monitors multiple keyboards without busy polling' },
        { step: '03 · Translate', detail: 'Map EV_KEY scancodes & Shift/CapsLock state to UTF-8' },
        { step: '04 · Rotate', detail: 'Buffered local writer rotates securely at 1 MiB ceiling' },
      ],
      snippetTitle: 'logger/reader.py — Non-blocking /dev/input multiplexing',
      snippet: `readable, _, _ = select.select(device_fds, [], [], 0.5)
for fd in readable:
    raw = os.read(fd, EVENT_SIZE)
    _sec, _usec, ev_type, code, value = struct.unpack(EVENT_FORMAT, raw)
    if ev_type == EV_KEY:
        token = translator.feed(code, value)
        if token:
            rotator.write(token)`,
      results: [
        'Operates independently of display server (both Wayland and X11)',
        'Zero-busy-wait event loop via POSIX select() and 1 MiB log rotation',
        'Verified with pytest unit suite, ruff linting, and GitHub Actions CI',
      ],
    },
    {
      slug: 'password-manager',
      category: 'crypto',
      metric: 'CLI · Secret Hygiene',
      title: 'Password Manager',
      blurb:
        'Python-based credential storage manager emphasizing secure secret handling, salted KDFs, and defensive hygiene.',
      description:
        'Built to practice defensive credential hygiene: separating salted key derivation from encrypted vault persistence, minimizing plaintext lifetime in memory, and enforcing clean CLI input handling to prevent accidental secret leakage.',
      tags: ['Python', 'Defensive Hygiene', 'CLI', 'Key Derivation'],
      repo: 'https://github.com/anmol-chhetri-G/Python-Password_manager',
      architecture: [
        { step: '01 · Derive', detail: 'Master passphrase stretched with salted KDF' },
        { step: '02 · Seal', detail: 'Authenticated vault envelope guards against tampering' },
        { step: '03 · Lookup', detail: 'Scoped retrieval keeps secrets out of shell history' },
        { step: '04 · Audit', detail: 'Strength & reuse checks surface weak credentials' },
      ],
      snippetTitle: 'vault/crypto.py — Salted KDF key derivation pattern',
      snippet: `def derive_vault_key(passphrase: str, salt: bytes) -> bytes:
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=600_000,
    )
    return base64.urlsafe_b64encode(kdf.derive(passphrase.encode("utf-8")))`,
      results: [
        'Salted KDF protects master secret against offline dictionary cracking',
        'Clean CLI boundary avoids passing secrets via process argv',
        'Built as an applied study in secret lifecycle and vault threat modeling',
      ],
    },
  ],
  // Smaller builds that live only as repo links — no detail pages.
  tinkering: [
    {
      title: 'hourglass',
      note: 'Toy project',
      repo: 'https://github.com/anmol-chhetri-G/hourglass',
    },
    {
      title: 'Sylph',
      note: 'Hobby project',
      repo: 'https://github.com/anmol-chhetri-G/Sylph',
    },
  ],
}
