/**
 * Single source of truth for everything on the site.
 * Edit the values below — no component changes required.
 */

export const profile = {
  name: 'Anmol Singh Chhetri',
  firstName: 'Anmol Singh',
  lastName: 'Chhetri',
  eyebrow: "Hello, I'm",
  badge: 'open to SOC roles · Security Analyst',
  role: 'Security Analyst · Blue Team Core, Red Team Curiosity',
  location: 'Kirtipur, Kathmandu, Nepal',
  email: 'anmolsinghchetri34@gmail.com',
  domain: 'anmolsinghchhetri.com.np',
  github: 'https://github.com/anmol-chhetri-G',
  linkedin: 'https://www.linkedin.com/in/anmol-chhetri-01408833a/',
  currently: {
    label: 'Currently',
    line1: 'Security Analyst · Cybanext',
    line2: 'BSc (Hons) Ethical Hacking',
  },
  metrics: [
    { value: '<10ms', label: 'detection' },
    { value: '−40%', label: 'false positives' },
    { value: '3', label: 'SIEM platforms' },
  ],
  summary:
    'I bridge offensive reconnaissance and defensive SIEM engineering — real-time incident analysis and alert triage across Splunk, Elastic, and Wazuh, backed by custom low-level tooling in Python, Rust, C, and Bash.',
  aboutExtra:
    'Currently pursuing a BSc (Hons) in Ethical Hacking and Cybersecurity at Softwarica College in partnership with Coventry University. I learn by building — raw-socket intrusion detectors, adaptive steganography, and input-event instrumentation that expose what defenders actually have to detect.',
  methodology: [
    {
      num: '01',
      badge: 'Defensive Operations',
      tone: 'primary',
      title: 'Blue Team & SIEM Detection',
      body: 'Deep-dive incident analysis, real-time alert triaging, and detection rule tuning across Splunk, Elastic, and Wazuh — engineered for sub-10ms inspection and high signal-to-noise ratios.',
      tags: ['Alert Correlation', 'Log Monitoring', 'Rule Refinement'],
    },
    {
      num: '02',
      badge: 'Offensive Thinking',
      tone: 'accent',
      title: 'Red Team & Proactive Hardening',
      body: 'Applying network reconnaissance, web vulnerability assessment, and continuous lab practice on TryHackMe and Hack The Box to anticipate adversary tactics before they become incidents.',
      tags: ['Network Recon', 'Web Vuln Assessment', 'Secure Coding'],
    },
  ],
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
      org: 'Cybanext Technologies',
      type: 'Internship',
      period: 'Sep 2026 – Present',
      location: 'Remote',
      current: true,
      points: [
        'Conducted deep-dive incident analysis and alert triaging within SIEM platforms (Splunk, Elastic, Wazuh) to identify, investigate, and mitigate security threats in real time.',
        'Monitored network traffic and system logs to detect unauthorized access, anomalies, and potential breaches for rapid incident response.',
        'Applied offensive security methodologies including network reconnaissance and web vulnerability assessment to proactively strengthen defensive postures.',
        'Refined detection rules and collaborated on blue team operations, leveraging practical lab experience from TryHackMe and Hack The Box.',
      ],
    },
    {
      role: 'Security Researcher',
      org: 'Independent Research',
      type: 'Self-employed',
      period: 'Aug 2026 – Present',
      location: 'Remote',
      current: true,
      points: [
        'Independent research across API security, web application testing, and vulnerability assessment.',
      ],
    },
  ],
  skills: [
    {
      label: 'SIEM & Threat Detection',
      category: 'defensive',
      items: ['Splunk', 'Elastic', 'Wazuh', 'Hive', 'TryHackMe', 'Hack The Box'],
    },
    {
      label: 'Systems & Security Code',
      category: 'systems',
      items: ['Python', 'C', 'Rust', 'Bash', 'PowerShell'],
    },
    {
      label: 'Networking & Protocols',
      category: 'network',
      items: ['TCP/IP', 'Raw Sockets', 'Subnetting', 'SSH', 'VTP', 'Ports & Protocols'],
    },
    {
      label: 'Systems & Tooling',
      category: 'systems',
      items: ['Linux', 'Windows', '/dev/input', 'Wayland & X11', 'Cross-platform tooling'],
    },
  ],
  certs: [
    {
      code: 'MCBTA',
      name: 'Certified Multi-Cloud Blue Team Analyst (MCBTA)',
      issuer: 'CyberWarfare Labs',
      url: 'https://labs.cyberwarfare.live/credential/achievement/6aa1e361ce6365c3b488ec7f',
      tags: ['Cloud Security', 'SIEM & Logs', 'Threat Detection'],
    },
    {
      code: 'SOC L1',
      name: 'SOC Analyst Level 1',
      issuer: 'InfoSecLabs',
      url: 'https://infoseclabs.io/verify?id=CERT-2026-3-7557-MX26JD',
      tags: ['Incident Triage', 'Alert Monitoring', 'SecOps'],
    },
    {
      code: 'CORE',
      name: 'Certified Cybersecurity Foundations (CORE)',
      issuer: 'Hackviser',
      url: 'https://hackviser.com/verify?id=HV-CORE-FVU4PC3K',
      tags: ['Security Fundamentals', 'Risk & Compliance', 'Network Security'],
    },
    {
      code: 'CRTOM',
      name: 'Certified Red Team Operations Manager (CRTOM)',
      issuer: 'Red Team Ops',
      url: '',
      tags: ['Adversary Emulation', 'Ops Management'],
    },
    {
      code: 'CAPIJ',
      name: 'CAPIJ — Certified API Hacking Junior',
      issuer: 'API Security',
      url: '',
      tags: ['API Testing', 'OWASP API'],
    },
    {
      code: 'TOP 12',
      name: 'HackAstra Finalist — Ranked 12th',
      issuer: 'National CTF / Hackathon',
      url: '',
      tags: ['CTF', 'Rapid Triage'],
    },
  ],
  projects: [
    {
      slug: 'network-ids',
      category: 'network',
      metric: '<10ms latency · −40% FP',
      title: 'Network Intrusion Detection System',
      blurb:
        'Real-time Python IDS for TCP/IP traffic monitoring with signature-based analysis to automate detection of unauthorized network probes.',
      description:
        'Built a raw-socket TCP/IP packet inspection engine in Python that continuously evaluates live frames against stateful port-scan, SYN-flood, and SSH brute-force signatures while correlating repeated probes to suppress noisy duplicate alerts.',
      tags: ['Python', 'TCP/IP', 'Raw Sockets', 'Signature Analysis'],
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
        'Python application for covert embedding and verified extraction using adaptive least-significant-bit steganography.',
      description:
        'Designed a multi-layer covert channel utility that encrypts payloads prior to embedding, selects 1–4 bits per pixel adaptively based on local image variance, resists chi-square steganalysis, and validates integrity with CRC32 checksums on extraction.',
      tags: ['Python', 'Adaptive LSB', 'Cryptography', 'CRC32'],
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
        'Educational Linux kernel input-event monitor (/dev/input) supporting Wayland and X11 with shift translation and 1 MiB log rotation.',
      description:
        'Built strictly for defensive research and endpoint telemetry study: reads raw keyboard event structs directly from Linux /dev/input devices using select() multiplexing, handles modifier translation across both Wayland and X11, rotates logs at 1 MiB, and runs under pytest, ruff, and GitHub Actions CI.',
      tags: ['Python', 'Offensive Research', 'Linux /dev/input', 'Wayland & X11'],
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
        'Python-based credential storage manager emphasizing secure secret handling fundamentals and local vault ergonomics.',
      description:
        'Built to practice hands-on credential hygiene: separating master key derivation from encrypted vault persistence, minimizing plaintext lifetime in memory, and enforcing clean CLI input handling to prevent accidental secret leakage.',
      tags: ['Python', 'Security', 'CLI', 'Key Derivation'],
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
