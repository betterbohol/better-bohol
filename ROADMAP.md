# Better Bohol — Project Roadmap

A proposed province-wide digital government and civic technology ecosystem for Bohol.

> [!IMPORTANT]
> Better Bohol is an independent civic technology initiative presented as a proposed plan. This document does not imply endorsement, authorization, data-sharing approval, or official adoption by the Provincial Government of Bohol or any municipality.

**Planning horizon:** 18 months from project authorization or formal kickoff.
**Status:** Working draft, subject to stakeholder consultation and validation.
**Intended readers:** Prospective collaborators, technical contributors, civic organizations, academic partners, and provincial and local government stakeholders.

## Contents

- [Rationale](#rationale)
- [Vision](#vision)
- [Mission](#mission)
- [Objectives](#objectives)
- [Who it serves](#who-it-serves)
- [Platform ecosystems](#platform-ecosystems)
- [Implementation roadmap](#implementation-roadmap)
- [Minimum viable product (MVP)](#minimum-viable-product-mvp)
- [Key performance indicators](#key-performance-indicators)
- [Key risks and mitigations](#key-risks-and-mitigations)
- [Immediate next steps](#immediate-next-steps)
- [References](#references)

## Rationale

Residents and visitors often need to consult multiple websites, social media pages, offices, and documents to understand government services or find current information. Information may be difficult to search, inconsistently updated, or presented in formats that are hard to reuse.

Better Bohol seeks to address this fragmentation through a unified, accessible, and standards-aligned digital experience: more than a conventional government website, combining a public information portal, a searchable service directory, digital service workflows, transparency and open-data tools, community participation features, tourism and economic-development information, and carefully governed AI-assisted access to verified public information.

### Reference platforms

| Reference | Relevant lessons for Better Bohol |
| --- | --- |
| [BetterGov.ph](https://bettergov.ph/) | Civic technology approach, service discovery, searchable public information, transparency-oriented tools, modular ecosystem |
| [Provincial Government of Bohol website](https://bohol.gov.ph/) | Existing institutional foundation, provincial office information, government announcements, and official sources that should be reviewed and linked |
| [eGovPH](https://egov.ph/) and the [eGov API ecosystem](https://eapi.gov.ph/) | Interoperability and authorized integration with national services rather than duplicating every national platform |
| [eLGU](https://elgu2.gov.ph/) | Potential reference for local government service workflows and digital transaction design |
| Sierra Bullones and Ubay local portals | Bohol-based examples of local service directories, Citizen's Charter information, and municipal digital services |
| [Open Data Philippines](https://data.gov.ph/) | Dataset cataloguing, metadata, machine-readable publication, and public reuse |

These references are starting points for comparative research, not proof that every listed feature is currently available or suitable for direct adoption. Before implementation, the project team should conduct a current feature, accessibility, legal, and technical review of each reference.

## Vision

A connected, inclusive, and trusted digital ecosystem that helps every Boholano access government information, services, opportunities, and public data.

## Mission

To improve access to public information and services through responsible technology, verified government content, interoperable systems, citizen participation, and sustainable collaboration.

## Objectives

1. Create a unified and accessible provincial digital gateway for residents, visitors, businesses, and institutions.
2. Make provincial offices, government services, Citizen's Charters, forms, and public announcements easy to find.
3. Gradually digitize selected government workflows in partnership with authorized offices.
4. Improve public access to budgets, procurement information, infrastructure projects, ordinances, resolutions, and open datasets.
5. Support tourism, local businesses, investment promotion, agriculture, fisheries, education, and employment information.
6. Introduce AI-assisted search and public information support grounded in verified, approved sources.
7. Establish reusable technical standards and integration patterns that participating municipalities can adopt without losing local autonomy.
8. Build a sustainable operating model with clear ownership, maintenance responsibilities, security controls, and contributor governance.

## Who it serves

| User group | Primary needs |
| --- | --- |
| Residents and Boholanos | Services, requirements, forms, announcements, assistance, requests, and application tracking |
| Municipal LGUs | Local profiles, service information, coordination, shared standards, and approved integrations |
| Businesses and investors | Business guidance, investment information, permits, opportunities, and official contacts |
| Tourists and visitors | Destinations, travel information, events, safety advisories, and verified local listings |
| Farmers and fisherfolk | Programs, assistance, market information, and relevant provincial services |
| Students and youth | Scholarships, education programs, training, and employment opportunities |
| OFWs and overseas Boholanos | Provincial updates, assistance channels, and investment or community information |
| Researchers and civil society | Public records, reports, datasets, ordinances, and accountability information |
| Provincial employees | Content administration, service processing, publication approvals, and reporting |

The platform is designed for province-wide use: the Province of Bohol, its municipalities and city, and their barangays. Administrative boundaries, official names, and geographic datasets must be validated against authoritative government sources before publication.

## Platform ecosystems

The long-term ecosystem may include the following capabilities. They should share common standards and infrastructure while respecting the authority and autonomy of participating local governments.

| Ecosystem | Summary |
| --- | --- |
| **Public portal** | Official homepage with announcements, events, and emergency advisories; directories of offices, services, municipalities, and barangays; news and documents; unified search |
| **Digital government services** | Searchable service catalogue, Citizen's Charter records, resident accounts, secure submissions, status tracking, and pilot workflows approved by responsible offices |
| **Transparency and open data** | Budget explorer, procurement information, infrastructure project tracker, searchable ordinances and resolutions, and a dataset catalogue |
| **Community and citizen participation** | Citizen feedback, issue reporting with routing, public consultations, and response history with privacy safeguards |
| **Tourism and economic development** | Verified tourism and business directories, interactive maps, provincial event calendar, and investment information |
| **Better Bohol AI** | Multilingual assistant (English, Filipino, Cebuano/Bisaya) with source-linked answers restricted to approved, authoritative materials and safety controls that prevent invented fees, requirements, or policies |

## Implementation roadmap

The following 18-month roadmap is indicative. The schedule should be recalibrated after discovery, stakeholder consultation, procurement planning, and confirmation of project resources.

### Roadmap at a glance

| Phase | Timeframe | Focus |
| --- | --- | --- |
| 0. Research and preparation | Months 1–2 | Audit, inventory, stakeholder interviews, and requirements baseline |
| 1. Technical foundation | Months 3–4 | Architecture, authentication, approval workflows, and design system |
| 2. Public portal | Months 5–6 | Homepage, directories, news, search, and accessibility testing |
| 3. Digital services | Months 7–9 | Pilot three to five services with citizen tracking |
| 4. Transparency and open data | Months 10–11 | Budgets, procurement, projects, ordinances, and datasets |
| 5. Tourism and AI | Months 12–14 | Tourism directories, maps, and multilingual AI search |
| 6. Pilot, expansion, and launch | Months 15–18 | Municipal pilot, training, security testing, and public launch |

### Phase 0: Research and preparation

**Months 1–2**

- Audit existing provincial and municipal websites and systems.
- Inventory offices, services, Citizen's Charters, datasets, documents, and integrations.
- Conduct stakeholder interviews and user research.
- Assess legal, privacy, security, accessibility, and technical requirements.
- Prepare the project charter, requirements baseline, and initial risk register.

### Phase 1: Technical foundation

**Months 3–4**

- Establish frontend, backend, database, and API architecture.
- Implement authentication, role-based permissions, and audit logging.
- Build content management, media management, and approval workflows.
- Set up backups, monitoring, error reporting, and recovery procedures.
- Create the design system and shared interface components.

### Phase 2: Public portal

**Months 5–6**

- Release homepage, news, announcements, and events.
- Publish office, service, municipality, and barangay directories.
- Add emergency information and document repository.
- Implement unified search and responsive layouts.
- Conduct public usability and accessibility testing.

### Phase 3: Digital services

**Months 7–9**

- Pilot three to five services with willing and authorized offices.
- Implement citizen registration, forms, and secure document uploads.
- Add reference numbers, status tracking, and notifications.
- Build office processing queues and service history.
- Validate privacy, retention, and operational procedures before expansion.

### Phase 4: Transparency and open data

**Months 10–11**

- Publish approved budget and procurement information.
- Launch infrastructure project records and map views.
- Create searchable ordinances and resolutions.
- Introduce dataset metadata, downloads, versioning, and update schedules.
- Validate each public record with its responsible source office.

### Phase 5: Tourism and AI

**Months 12–14**

- Launch verified tourism and business directories.
- Implement tourism maps and provincial event information.
- Build the AI knowledge base from approved sources.
- Introduce source-linked multilingual AI search and assistance.
- Conduct AI safety, accuracy, and privacy testing.

### Phase 6: Pilot, expansion, and launch

**Months 15–18**

- Pilot with selected provincial offices and participating municipalities.
- Train administrators and publish operating documentation.
- Conduct security testing, accessibility review, and recovery exercises.
- Expand onboarding and launch public awareness activities.
- Establish long-term support, maintenance, and governance arrangements.

## Minimum viable product (MVP)

The first release should prioritize reliable public information and maintainable administration over complex transactions.

| MVP component | Minimum release capability |
| --- | --- |
| Public homepage | Provincial identity, announcements, events, emergency advisories, and popular services |
| Government directory | Verified offices, departments, contacts, locations, and responsibilities |
| Service directory | Searchable service descriptions and verified Citizen's Charter information |
| Municipality directory | Municipal and barangay profiles with validated geographic references |
| News and events CMS | Drafting, review, publication, scheduling, and archive |
| Unified search | Search services, offices, news, documents, and public information |
| Emergency information | Verified hotlines and official advisories |
| Admin dashboard | Role management, content workflows, media, and audit logs |

## Key performance indicators

Proposed initial targets, to be validated and baselined after launch.

| Measure | Proposed target |
| --- | --- |
| Provincial office profiles | All identified offices represented with verified information |
| Municipal profiles | All municipalities and Tagbilaran City represented |
| Barangay directory | Complete directory validated against authoritative records |
| Priority services documented | At least 50, subject to verified source material |
| Citizen's Charter accuracy | All published service records have a responsible source and verification date |
| Initial digital services | Three to five approved pilot workflows |
| Open datasets | At least 10 approved datasets, where suitable source data is available |
| AI factual answers | All government-specific answers provide authoritative source references or clearly state that information is unavailable |
| Critical security findings | Zero unresolved critical findings at public launch |
| Platform availability | Target 99.9% monthly availability, subject to hosting and service scope |
| Privileged action audit coverage | 100% of privileged administrative actions logged |

Additional impact measures may include service completion rates, processing times, citizen satisfaction, office response times, search success, content freshness, accessibility results, and municipal participation.

## Key risks and mitigations

| Risk | Mitigation |
| --- | --- |
| No formal government partnership | Label prototypes clearly; seek formal sponsorship and approvals before official operation |
| Outdated or incomplete records | Assign data owners, verification dates, and review schedules |
| Limited contributor capacity | Use modular scope, documentation, code review, and realistic staffing |
| Unavailable external APIs | Begin with verified public information and approved manual workflows |
| Privacy or security incident | Minimize data collection, conduct assessments, restrict access, and test controls |
| Unreliable AI output | Ground answers in approved sources, evaluate continuously, and provide human escalation |
| Unfunded operating costs | Prepare a multi-year cost model and identify an accountable operator |
| Low municipal participation | Use phased onboarding, municipal coordinators, and shared standards |
| Political or administrative transition | Institutionalize documentation, governance, ownership, and operating procedures |

## Immediate next steps

### Deliverables

| Deliverable | Purpose | Suggested owner |
| --- | --- | --- |
| Project charter | Mission, scope, objectives, governance, stakeholders, and decision rights | Project lead |
| Research and requirements document | User needs, office workflows, service inventory, and source data | Research lead / office representatives |
| System architecture document | Modules, data flows, APIs, infrastructure, security, and integrations | Technical lead |
| UI/UX prototype | Public portal, service discovery, resident experience, and admin workflows | Design lead |
| Development and resource plan | Priorities, milestones, staffing, costs, and acceptance criteria | Project lead / technical lead |
| Privacy and security plan | Data classification, assessments, safeguards, retention, and incident response | Privacy / security leads |
| Partnership and governance plan | Sponsorship, ownership, data responsibilities, and operating model | Project leadership |

### First 30 days

- Confirm the initiative's status, project sponsor, and decision-making structure.
- Identify the first group of technical and research collaborators.
- Create a shared project repository and documentation workspace.
- Inventory official provincial and municipal information sources.
- Prepare interview questions for offices and prospective users.
- Review the existing provincial website and selected Bohol-based digital portals.
- Agree on the MVP scope and the criteria for selecting pilot services.

## References

- [BetterGov.ph](https://bettergov.ph/)
- [BetterGov.ph on GitHub](https://github.com/)
- [Provincial Government of Bohol](https://bohol.gov.ph/)
- [eGovPH](https://egov.ph/)
- [eGov API Developer Portal](https://eapi.gov.ph/)
- [eLGU](https://elgu2.gov.ph/)
- [Open Data Philippines](https://data.gov.ph/)
- [Republic Act No. 11032 — Ease of Doing Business and Efficient Government Service Delivery Act](https://www.officialgazette.gov.ph/2018/05/28/republic-act-no-11032/) (Official Gazette)
- [Republic Act No. 10173 — Data Privacy Act of 2012](https://www.officialgazette.gov.ph/2012/08/15/republic-act-no-10173/) (Official Gazette)
- [National Privacy Commission](https://privacy.gov.ph/)
- [Republic Act No. 12254 — E-Governance Act](https://lawphil.net/statutes/repacts/ra2025/ra_12254_2025.html) (Lawphil)

---

*Based on the Better Bohol Project Roadmap & Strategic Master Plan working draft (December 2026). This roadmap does not imply endorsement or official adoption by the Provincial Government of Bohol or any municipality.*