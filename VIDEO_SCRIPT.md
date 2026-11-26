# 🎬 PriVora — 4 to 5-Minute Video Demonstration Script & Pitch

**Target Video Duration:** 4:30 – 5:00 minutes  
**Speakers:**
1. **Aditya** (Lead / Presenter): Executive Pitch, Project Introduction, Live End-to-End Demo, High-Level Architecture
2. **Ashutosh** (Security Engineer 1): Cryptographic Engine, Envelope Encryption, Storage Isolation & File Pipeline
3. **Miss Vohra** (Security Engineer 2): Zero-Trust Authentication, Dual-Token Lifecycle, IDOR Uniform 404s, Atomic Concurrency & Closing

---

## ⏱️ Video Timeline Blueprint

```text
[0:00 - 0:30] (30s)  ── Executive Pitch & Problem Hook        ── Aditya
[0:30 - 1:45] (75s)  ── Live UI & Feature Walkthrough Demo    ── Aditya
[1:45 - 2:15] (30s)  ── High-Level System Architecture        ── Aditya
[2:15 - 3:30] (75s)  ── Cryptographic & Storage Security      ── Ashutosh
[3:30 - 4:45] (75s)  ── Auth, IDOR & Concurrency Hardening    ── Miss Vohra
[4:45 - 5:00] (15s)  ── Final Verdict & Wrap-Up               ── Miss Vohra / Team
```

---

## 📋 Pre-Recording Setup & Demo Checklist

Before hitting record, ensure the following are prepared:
- [ ] **Two Browser Windows Side-by-Side:**
  - Left Window: Logged in as **Alice (Vault Owner)**.
  - Right Window (Incognito): Logged in as **Bob (Collaborator)**.
- [ ] **Sample Files Ready:**
  - `confidential_report.pdf` (legitimate PDF for upload demo).
  - Optional: `payload.pdf.exe` (to showcase instant file-upload rejection).
- [ ] **Diagram Images Open in Tabs or Slides:**
  - Tab 1: `Privora Vault System Architecture Diagram.png`
  - Tab 2: `Privora Vault ER Diagram Infographic.png`
- [ ] **Theme Preference:** Set one window to Obsidian Dark Glassmorphic and the other to Vault Brass Light to subtly showcase dual-theme support.

---

# 🎙️ Speaker-by-Speaker Script

---

### Part 1: Executive Pitch & Introduction (0:00 - 0:30)
**Speaker:** Aditya  
**On-Screen Visual:** Camera on Aditya, or split-screen with the sleek PriVora login/vault landing screen.

> **[ADITYA speaks]**
>
> "Hello everyone! Welcome to the demonstration of **PriVora** — a secure, zero-trust collaborative vault and real-time file sharing system.
>
> In today's digital landscape, modern cloud storage forces a dangerous compromise. Files are often stored unencrypted on cloud disks, authentication tokens are left vulnerable to XSS inside browser `localStorage`, and delayed revocation leaves open access windows for evicted users.
>
> We built **PriVora** to eliminate these vulnerabilities. By combining authenticated AES-256-GCM envelope encryption, in-memory token rotation, and instant WebSocket eviction, PriVora delivers uncompromising privacy with real-time multi-user collaboration. Let's dive straight into the live platform."

---

### Part 2: Live Platform & End-to-End Demo (0:30 - 1:45)
**Speaker:** Aditya  
**On-Screen Visual:** Screen recording of PriVora UI (Split-screen: Alice on Left, Bob on Right).

> **[ADITYA speaks while demonstrating]**
>
> *(Action: Show the dashboard with rooms)*  
> "Here is the PriVora interface, designed with a sleek glassmorphic UI supporting both dark and light modes.
>
> *(Action: Create a new room called 'Project Apollo')*  
> First, as Alice, I create a new secure room called **'Project Apollo'**. Each room is an isolated cryptographic workspace with strict Role-Based Access Control.
>
> *(Action: Generate a Join Key with role 'Editor')*  
> To invite my team member Bob, I generate a cryptographic Join Key. These are high-entropy, 256-bit unguessable tokens where the server stores only a SHA-256 hash.
>
> *(Action: Switch to Bob's window on the right; paste key to join)*  
> On the right, Bob pastes the join key. Notice what happens instantly: via our WebSocket engine, Alice's screen immediately updates with Bob's active presence indicator in real time.
>
> *(Action: Alice uploads `confidential_report.pdf`)*  
> Now, Alice uploads a confidential document. Watch how fast it streams. On the server, this file is encrypted on the fly with a unique, one-time Data Encryption Key before it ever touches storage. Bob's screen updates immediately with the new file notification.
>
> *(Action: Click 'Share' on the file -> generate Public Share link with max downloads = 1)*  
> If Alice needs to share this externally, PriVora supports ephemeral public share links with configurable download limits, such as burn-after-reading.
>
> *(Action: Alice clicks 'Remove Member' on Bob)*  
> Finally, look at our real-time eviction in action. When Alice revokes Bob's membership, Bob's WebSocket connection is severed instantly and his client is kicked straight to the lobby with zero token lag or stale session windows!
>
> Now, let's understand how this works under the hood."

---

### Part 3: System Architecture Overview (1:45 - 2:15)
**Speaker:** Aditya  
**On-Screen Visual:** Switch to `Privora Vault System Architecture Diagram.png` with mouse cursor pointing to each layer.

> **[ADITYA speaks]**
>
> "PriVora is built on a containerized, 4-tier defense-in-depth architecture:
>
> 1. **Client Tier:** A React 18 TypeScript SPA that enforces strict memory isolation — never storing access tokens on disk.
> 2. **Edge Gateway:** An Nginx reverse proxy providing TLS termination, strict Content Security Policies, and rate limiting.
> 3. **Application Core:** A modular Node.js and Express backend handling role-based access control and streaming pipelines.
> 4. **Dual-Persistence Layer:** PostgreSQL 16 stores structured relational metadata and cryptographic keys, while MinIO S3 object storage holds raw ciphertext streams.
>
> To walk you through how our cryptographic engine and file storage pipeline secure data at rest, I’ll hand it over to **Ashutosh**."

---

### Part 4: Cryptographic Engine & Storage Isolation (2:15 - 3:30)
**Speaker:** Ashutosh  
**On-Screen Visual:** Camera on Ashutosh / Screen showing the Envelope Encryption diagram from the report or ER diagram.

> **[ASHUTOSH speaks]**
>
> "Thank you, Aditya. 
>
> At the core of PriVora is our **Two-Tier Envelope Encryption Engine**. We reject the flawed practice of using a single global key to encrypt all user files.
>
> Here is how PriVora secures every upload:
>
> 1. **Per-File Data Encryption Key (DEK):** Whenever a file is uploaded, the server generates a unique, cryptographically secure 256-bit key in memory.
> 2. **Authenticated AES-256-GCM Streaming:** The incoming file stream is encrypted chunk-by-chunk using a 96-bit random IV and produces a 128-bit authentication tag. This tag guarantees that any ciphertext bit-flipping or tampering during transit immediately fails decryption.
> 3. **Key Wrapping & RAM Zeroization:** The DEK is encrypted using our master Key Encryption Key (KEK). Crucially, the raw DEK buffer is zeroed out in memory using `dek.fill(0)` the exact millisecond the cipher stream completes.
> 4. **Complete Storage Isolation:** The encrypted DEK and authentication metadata are stored in PostgreSQL, while the raw ciphertext chunks are stored in MinIO under anonymous UUID paths. Even if an attacker completely compromises our S3 storage, they obtain only opaque, unreadable ciphertext.
>
> Additionally, our **Multi-Layer File Pipeline** checks magic bytes to detect disguised executables, rejects double-extensions like `invoice.pdf.exe`, and enforces a 25 megabyte hard ceiling per file.
>
> Now, **Miss Vohra** will explain how we secure authentication, access control, and real-time defense."

---

### Part 5: Zero-Trust Authentication, Access Control & Real-Time Defense (3:30 - 4:45)
**Speaker:** Miss Vohra  
**On-Screen Visual:** Camera on Miss Vohra / Screen showing the 9 Security Pillars table or dual-token auth diagram.

> **[MISS VOHRA speaks]**
>
> "Thank you, Ashutosh.
>
> Even the strongest encryption fails if authentication or access control is compromised. PriVora implements defense-in-depth across the entire user session lifecycle:
>
> 1. **Timing-Resistant Argon2id:** Passwords are hashed using the memory-hard Argon2id algorithm with 64 megabytes of memory cost. To defeat user enumeration attacks, if an attacker queries a non-existent account, PriVora executes a dummy Argon2id hash verification to ensure constant-time response latency.
> 2. **Dual-Token Architecture with Family Revocation:** Our short-lived access JWT lives purely in JavaScript memory, completely eliminating XSS token theft. Our long-lived refresh token is stored in an `HttpOnly`, `SameSite=Strict` cookie. Every refresh generates a new token; if a consumed token is ever replayed by an attacker, PriVora detects token reuse and immediately revokes the **entire session family**.
> 3. **Uniform 404s for IDOR Protection:** If a user attempts to access a room or file they do not belong to, PriVora returns a uniform `404 Not Found` — never a `403 Forbidden`. This prevents adversaries from discovering valid resource UUIDs.
> 4. **Atomic Concurrency:** When a public link has a maximum download limit of one, our PostgreSQL queries use atomic `UPDATE ... WHERE download_count < max_downloads`. In stress testing under 50 simultaneous requests, exactly one succeeds and 49 are safely blocked.
> 5. **Redacted Audit Logging:** Every administrative action, membership change, and access attempt is asynchronously logged to PostgreSQL with sensitive credentials and keys automatically redacted."

---

### Part 6: Summary & Closing (4:45 - 5:00)
**Speaker:** Miss Vohra (or Aditya & Team)  
**On-Screen Visual:** Camera on all 3 members (or PriVora GitHub / Dashboard screen).

> **[MISS VOHRA / ALL speak]**
>
> "PriVora has achieved a 100% pass rate across all 79 security and integration test cases, demonstrating that rigorous, zero-knowledge confidentiality and rich, real-time collaboration can exist in one cohesive platform.
>
> Thank you so much for watching our demonstration of PriVora!"

---

## 💡 Quick Tips for a Polished Recording
1. **Rehearse the Handoffs:** Practice the 2-second transition phrases ("I’ll hand it over to Ashutosh...", "Thank you, Aditya...").
2. **Smooth Cursor Movement:** During Aditya's demo, avoid erratic mouse movement; let clicks be deliberate and steady.
3. **Audio Consistency:** Ensure all three speakers speak at approximately the same volume and distance from their microphones.
4. **Target Pacing:** Maintain a steady conversational pace of ~130–140 words per minute to comfortably hit the 4:45 mark.
