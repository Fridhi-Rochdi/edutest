# EduAI Platform — Plateforme Universitaire Intelligente

> **Document d'architecture rédigé par un architecte logiciel**
> Ce README est conçu comme un dossier d'architecture complet : choix technologiques, choix d'architecture, diagrammes UML (activité, classe, entité-association), explication du pipeline RAG, du service OCR, et du fonctionnement global de la solution.

---

## Table des matières

1. [Vue d'ensemble du projet](#1-vue-densemble-du-projet)
2. [Choix technologiques](#2-choix-technologiques)
3. [Choix d'architecture](#3-choix-darchitecture)
4. [Architecture globale de l'application](#4-architecture-globale-de-lapplication)
5. [Diagramme de fonctionnement de la solution](#5-diagramme-de-fonctionnement-de-la-solution)
6. [Pipeline CI/CD](#6-pipeline-cicd)
7. [Diagrammes d'activité](#7-diagrammes-dactivité)
8. [Diagramme de classes](#8-diagramme-de-classes)
9. [Diagramme entité-association (MCD)](#9-diagramme-entité-association-mcd)
10. [Choix du service OCR](#10-choix-du-service-ocr)
11. [Choix du RAG (Retrieval Augmented Generation)](#11-choix-du-rag-retrieval-augmented-generation)
12. [Structure du projet](#12-structure-du-projet)
13. [Installation et déploiement](#13-installation-et-déploiement)
14. [API Reference](#14-api-reference)
15. [Sécurité](#15-sécurité)
16. [Monitoring et Observabilité](#16-monitoring-et-observabilité)
17. [Roadmap](#17-roadmap)

---

## 1. Vue d'ensemble du projet

**EduAI** est une plateforme éducative universitaire propulsée par l'intelligence artificielle. Elle offre un écosystème complet pour quatre types d'utilisateurs : **étudiants**, **parents**, **administrateurs universitaires** et **administrateurs système**.

### Objectifs métier

| Objectif | Description |
|---|---|
| **Chat RAG** | Permettre aux étudiants de poser des questions et d'obtenir des réponses basées sur les documents officiels de l'université (syllabus, règlements, guides) |
| **Analyse de relevés de notes** | Extraire automatiquement le GPA, les cours et les notes depuis un PDF de transcript via OCR + IA |
| **Tuteur IA personnalisé** | Offrir un accompagnement pédagogique adapté à chaque étudiant |
| **Évaluation de dissertations** | Noter et corriger les dissertations des étudiants avec feedback constructif |
| **Génération de questions SAT** | Créer des QCM de type SAT et évaluer les réponses |
| **Recherche sémantique** | Rechercher dans la base documentaire universitaire par sens, pas par mot-clé |
| **Portail parent** | Permettre aux parents de suivre le parcours académique de leurs enfants |
| **Gestion documentaire** | Permettre aux admins d'uploader des documents PDF qui seront indexés pour le RAG |

---

## 2. Choix technologiques

### 2.1 Frontend

| Technologie | Version | Justification |
|---|---|---|
| **Next.js** | 16.2 | Framework React avec rendu SSR/SSG, routing basé sur le système de fichiers, optimisations automatiques (code-splitting, images). Choisi pour son écosystème mature et sa compatibilité avec le SEO et la performance |
| **React** | 19.2 | Bibliothèque UI standard de l'industrie. Hooks, composants fonctionnels, écosystème massif |
| **Tailwind CSS** | 4.x | Framework CSS utility-first permettant un design system cohérent, une maintenance facilitée et une bundle CSS minimale (purge des classes non utilisées) |
| **TypeScript** | 5.x | Typage statique pour la sûreté du code, autocomplétion IDE, détection des erreurs à la compilation |
| **Axios** | 1.x | Client HTTP avec intercepteurs, gestion des erreurs et support des tokens JWT |

### 2.2 Backend

| Technologie | Version | Justification |
|---|---|---|
| **NestJS** | 11.x | Framework Node.js structuré en modules, inspiré d'Angular. Architecture propre, DI (Dependency Injection), décorateurs, guards, interceptors. Idéal pour une API REST maintenable |
| **Prisma ORM** | 6.x | ORM type-safe pour TypeScript. Génération automatique du client, migrations déclaratives, introspection du schéma. Support natif de pgvector via `postgresqlExtensions` |
| **Passport + JWT** | 11.x / 4.x | Stratégie d'authentification stateless avec tokens JWT (access + refresh). Scalable horizontalement sans session serveur |
| **class-validator / class-transformer** | 0.15 / 0.5 | Validation des DTOs côté serveur via décorateurs |
| **Swagger / OpenAPI** | 11.x | Documentation API auto-générée disponible sur `/api/docs` |
| **Multer** | 2.x | Middleware d'upload de fichiers (multipart/form-data) pour les PDF |

### 2.3 Base de données & Stockage

| Technologie | Justification |
|---|---|
| **PostgreSQL** | SGBD relationnel ACID, mature, extensible. Choisi pour sa fiabilité et son écosystème |
| **pgvector** | Extension PostgreSQL pour le stockage et la recherche vectorielle. **Évite l'ajout d'une base vectorielle externe** (Pinecone, Weaviate). Les embeddings sont stockés directement dans PostgreSQL, ce qui simplifie l'architecture et garantit la cohérence transactionnelle |
| **MinIO** | Stockage d'objets S3-compatible pour les fichiers PDF (documents universitaires, relevés de notes). Choisi pour son auto-hébergement et sa compatibilité S3 |
| **Redis** | Cache et gestion de sessions. Utilisé pour le cache des tokens et futures optimisations |
| **RabbitMQ** | Message broker pour la communication asynchrone entre services (ex: file d'attente pour le traitement OCR) |

### 2.4 Intelligence Artificielle

| Technologie | Justification |
|---|---|
| **NVIDIA NIM API** | Fournisseur d'IA via API REST compatible OpenAI. Utilise `meta/llama-3.1-8b-instruct` pour la génération de texte et `nvidia/nv-embedqa-e5-v5` pour les embeddings. Choisi pour la qualité des modèles, la latence faible et le coût compétitif |
| **Architecture Provider Pattern** | Interface `AIProviderInterface` injectable permettant de changer de fournisseur IA (OpenAI, Anthropic, local) sans modifier le code métier |

### 2.5 Service OCR

| Technologie | Justification |
|---|---|
| **Python + FastAPI** | Service microservice léger et rapide pour l'extraction de texte depuis PDF |
| **PyMuPDF (fitz)** | Bibliothèque d'extraction de texte PDF haute performance, précise et sans dépendance système lourde |

### 2.6 Infrastructure & DevOps

| Technologie | Justification |
|---|---|
| **Docker + Docker Compose** | Conteneurisation de tous les services pour la reproductibilité et le déploiement |
| **Prometheus** | Monitoring et collecte de métriques |
| **Grafana** | Visualisation des métriques et dashboards |

---

## 3. Choix d'architecture

### 3.1 Style architectural : Modular Monolith + Microservice OCR

```
┌─────────────────────────────────────────────────────────────┐
│                    ARCHITECTURE STYLE                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────────┐ │
│  │   Frontend   │    │   Backend    │    │  OCR Service  │ │
│  │  (Next.js)   │───▶│  (NestJS)    │───▶│  (FastAPI)    │ │
│  │  Monolithe   │    │  Modulaire   │    │  Microservice │ │
│  └──────────────┘    └──────┬───────┘    └───────────────┘ │
│                             │                                │
│                    ┌────────┴────────┐                      │
│                    │   Data Layer     │                      │
│                    │  PostgreSQL      │                      │
│                    │  + pgvector      │                      │
│                    │  + MinIO         │                      │
│                    │  + Redis         │                      │
│                    │  + RabbitMQ      │                      │
│                    └─────────────────┘                      │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Justification des choix architecturaux

| Décision | Alternative envisagée | Justification |
|---|---|---|
| **Modular Monolith (NestJS)** | Microservices complets | La complexité métier est modérée. Un monolithe modulaire offre la simplicité de déploiement d'un monolithe avec la séparation de préoccupations des microservices. Chaque module (auth, chat, document, etc.) est indépendant avec son propre controller, service et DTO |
| **Microservice OCR séparé (Python)** | Bibliothèque Node.js | L'extraction de texte PDF est gourmande en CPU. Python possède les meilleures bibliothèques OCR (PyMuPDF, pytesseract). Un service séparé permet de scaler indépendamment et d'utiliser le meilleur outil pour la tâche |
| **pgvector dans PostgreSQL** | Base vectorielle externe (Pinecone, Weaviate) | Évite d'ajouter un composant infrastructurel supplémentaire. Garantit la cohérence transactionnelle entre les documents et leurs embeddings. Simplifie les sauvegardes et la maintenance |
| **Provider Pattern pour l'IA** | Appels directs à l'API | Découplage entre le code métier et le fournisseur IA. Permet de changer de modèle (OpenAI, local, etc.) en modifiant un seul fichier |
| **JWT stateless** | Sessions serveur | Permet le scaling horizontal sans état partagé. Le refresh token gère la durée de session |
| **MinIO pour le stockage** | Stockage local / S3 cloud | Auto-hébergement, compatible S3, évite les coûts cloud et garde les données sous contrôle |

### 3.3 Principes de conception appliqués

- **Séparation des préoccupations** : Chaque module NestJS a une responsabilité unique
- **Dependency Injection** : Injection des services via le système DI de NestJS
- **Strategy Pattern** : `AIProviderInterface` pour l'abstraction du fournisseur IA
- **Guard Pattern** : `JwtAuthGuard` + `RolesGuard` pour l'authentification et l'autorisation
- **DTO Pattern** : Validation des entrées via class-validator
- **Repository Pattern** : Prisma agit comme couche d'accès aux données type-safe

---

## 4. Architecture globale de l'application

```mermaid
graph TB
    subgraph "Client"
        UI[Frontend Next.js<br/>Port 3001]
    end

    subgraph "API Gateway Layer"
        BE[Backend NestJS<br/>Port 3000]
        SW[Swagger Docs<br/>/api/docs]
    end

    subgraph "Microservices"
        OCR[OCR Service<br/>Python FastAPI<br/>Port 8000]
    end

    subgraph "AI Layer"
        NIM[NVIDIA NIM API<br/>LLM + Embeddings]
        PROV[NvidiaNimProvider<br/>Strategy Pattern]
    end

    subgraph "Data Layer"
        PG[(PostgreSQL<br/>+ pgvector)]
        MINIO[(MinIO<br/>Stockage objets)]
        REDIS[(Redis<br/>Cache)]
        RABBIT[RabbitMQ<br/>Message Broker]
    end

    subgraph "Monitoring"
        PROM[Prometheus<br/>Port 9090]
        GRAF[Grafana<br/>Port 3002]
    end

    UI -->|REST API / JWT| BE
    BE --> SW
    BE -->|HTTP| OCR
    BE -->|Strategy| PROV
    PROV -->|HTTPS| NIM
    BE -->|Prisma ORM| PG
    BE -->|S3 SDK| MINIO
    BE -->|Cache| REDIS
    BE -->|AMQP| RABBIT
    BE -->|Metrics| PROM
    PROM --> GRAF
```

### 4.1 Flux de données principal

```mermaid
flowchart LR
    subgraph "Upload & Indexation"
        A1[Admin upload PDF] --> A2[MinIO Storage]
        A2 --> A3[Extraction texte]
        A3 --> A4[Chunking 1000 chars / 200 overlap]
        A4 --> A5[Embeddings NVIDIA]
        A5 --> A6[(pgvector)]
    end

    subgraph "Query & RAG"
        B1[Student question] --> B2[Embedding question]
        B2 --> B3[Similarity Search<br/>cosine distance]
        B3 --> B4[Top-3 chunks]
        B4 --> B5[LLM Generation<br/>with context]
        B5 --> B6[Answer + Sources]
    end

    A6 -.->|indexed| B3
```

---

## 5. Diagramme de fonctionnement de la solution

```mermaid
graph TD
    %% User entry
    USER[Utilisateur accède à la plateforme]
    USER --> AUTH{Authentifié?}
    AUTH -->|Non| LOGIN[Page de connexion]
    LOGIN -->|JWT| DASHBOARD[Dashboard selon rôle]
    AUTH -->|Oui| DASHBOARD

    DASHBOARD --> CHOIX{Choix fonctionnalité}

    CHOIX -->|Chat| CHAT[Chat RAG]
    CHOIX -->|Relevé de notes| TRANS[Analyse Transcript]
    CHOIX -->|Tuteur| TUTOR[Tuteur IA]
    CHOIX -->|Dissertation| ESSAY[Évaluation Essay]
    CHOIX -->|SAT| SAT[Questions SAT]
    CHOIX -->|Recherche| SEARCH[Recherche sémantique]
    CHOIX -->|Upload doc| DOC[Upload Document<br/>Admin seulement]
    CHOIX -->|Suivi| PARENT[Portail Parent]

    %% Chat RAG flow
    CHAT --> Q1[Question étudiant]
    Q1 --> E1[Embedding de la question]
    E1 --> S1[Recherche vectorielle pgvector]
    S1 --> C1[Récupération Top-3 chunks]
    C1 --> L1[Génération LLM avec contexte]
    L1 --> R1[Réponse + sources citées]
    R1 --> SAVE1[Sauvegarde conversation]

    %% Transcript flow
    TRANS --> U1[Upload PDF transcript]
    U1 --> OCR1[Extraction texte PyMuPDF]
    OCR1 --> AI1[Analyse IA → JSON structuré]
    AI1 --> DB1[Sauvegarde GPA + cours]

    %% Tutor flow
    TUTOR --> Q2[Question pédagogique]
    Q2 --> L2[Réponse pédagogique IA]
    L2 --> R2[Explication du raisonnement]

    %% Essay flow
    ESSAY --> U2[Soumission dissertation]
    U2 --> AI2[Évaluation sur 10 + corrections]
    AI2 --> R3[Feedback constructif]

    %% SAT flow
    SAT --> GEN[IA génère QCM]
    GEN --> ANS[Étudiant répond]
    ANS --> EVAL[IA évalue + explique]

    %% Search flow
    SEARCH --> Q3[Requête étudiant]
    Q3 --> E2[Embedding requête]
    E2 --> S2[Similarity Search]
    S2 --> SYN[Synthèse IA]
    SYN --> R4[Résultats + résumé]

    %% Document upload flow
    DOC --> U3[Upload PDF]
    U3 --> M1[Stockage MinIO]
    M1 --> EX1[Extraction texte]
    EX1 --> CH1[Chunking]
    CH1 --> EM1[Embeddings]
    EM1 --> IDX[Indexation pgvector]

    %% Parent flow
    PARENT --> VIEW[Consulte progression enfant]
```

---

## 6. Pipeline CI/CD

```mermaid
graph LR
    subgraph "Source"
        DEV[Développeur<br/>push code] --> GIT[Git Repository]
    end

    subgraph "CI - Continuous Integration"
        GIT --> LINT[Lint ESLint/Prettier]
        LINT --> TEST[Tests Unitaires<br/>Jest]
        TEST --> BUILD_BE[Build Backend<br/>nest build]
        BUILD_BE --> BUILD_FE[Build Frontend<br/>next build]
        BUILD_FE --> BUILD_OCR[Build OCR<br/>Docker Python]
    end

    subgraph "CD - Continuous Deployment"
        BUILD_OCR --> COMPOSE[docker-compose build]
        COMPOSE --> DEPLOY[Déploiement<br/>Docker Compose]
    end

    subgraph "Runtime"
        DEPLOY --> RUN[Services en exécution]
        RUN --> MON[Prometheus<br/>Monitoring]
        MON --> VIZ[Grafana<br/>Dashboards]
    end
```

### 6.1 Étapes du pipeline détaillées

| Étape | Commande | Outil |
|---|---|---|
| 1. Lint | `npm run lint` | ESLint + Prettier |
| 2. Tests unitaires | `npm test` | Jest |
| 3. Tests E2E | `npm run test:e2e` | Jest + Supertest |
| 4. Build Backend | `npm run build` | NestJS CLI / TypeScript |
| 5. Build Frontend | `npm run build` | Next.js |
| 6. Build Docker | `docker-compose build` | Docker |
| 7. Déploiement | `docker-compose up -d` | Docker Compose |
| 8. Migration DB | `npx prisma migrate deploy` | Prisma CLI |
| 9. Monitoring | Prometheus scrape | Prometheus |

---

## 7. Diagrammes d'activité

### 7.1 Activité — Processus RAG complet

```mermaid
flowchart TD
    START([Début: Question étudiant]) --> AUTH[Vérifier JWT]
    AUTH -->|Invalide| ERR1[401 Unauthorized]
    AUTH -->|Valide| EMB[ Générer embedding de la question<br/>NVIDIA nv-embedqa-e5-v5]

    EMB --> SEARCH[Recherche similarité cosinus<br/>dans pgvector]
    SEARCH --> CHECK{Chunks trouvés?}
    CHECK -->|Non| NOCTX[Générer sans contexte]
    CHECK -->|Oui| CTX[Assembler contexte<br/>Top-3 chunks]

    CTX --> GEN[Envoyer au LLM<br/>llama-3.1-8b-instruct<br/>avec system prompt + contexte]
    NOCTX --> GEN
    GEN --> RESP[Réponse LLM]

    RESP --> SAVE_Q[Sauvegarder message USER]
    SAVE_Q --> SAVE_A[Sauvegarder message ASSISTANT<br/>+ sources JSON]
    SAVE_A --> RETURN[Retourner réponse + sources]
    RETURN --> END([Fin])
```

### 7.2 Activité — Upload et indexation document

```mermaid
flowchart TD
    START([Début: Upload PDF]) --> AUTH[Vérifier JWT + Rôle<br/>UNIVERSITY_ADMIN ou ADMIN]
    AUTH -->|Refusé| ERR[403 Forbidden]
    AUTH -->|Autorisé| VALID[Valider fichier<br/>PDF only, max 10MB]

    VALID -->|Invalide| ERR2[400 Bad Request]
    VALID -->|Valide| UPLOAD[Upload vers MinIO]

    UPLOAD --> EXTRACT[Extraction texte<br/>pdf-parse]
    EXTRACT --> CLEAN[Nettoyage texte<br/>suppression espaces]
    CLEAN --> CHUNK[Découpage en chunks<br/>1000 chars, 200 overlap]

    CHUNK --> LOOP{Chunks restants?}
    LOOP -->|Oui| EMBED[Générer embedding<br/>NVIDIA NIM]
    EMBED --> STORE[Insérer dans pgvector<br/>Embedding table]
    STORE --> LOOP
    LOOP -->|Non| SAVE_DOC[Sauvegarder Document<br/>en base]
    SAVE_DOC --> DONE([Fin: Document indexé])
```

### 7.3 Activité — Authentification et routing par rôle

```mermaid
flowchart TD
    START([Utilisateur accède]) --> LOGIN{A un token JWT?}
    LOGIN -->|Non| PAGE_LOGIN[Page de connexion]
    LOGIN -->|Oui| VERIFY[Vérifier token]

    VERIFY -->|Invalide| PAGE_LOGIN
    VERIFY -->|Valide| ROLE{Rôle utilisateur?}

    ROLE -->|STUDENT| DASH_S[Dashboard Étudiant<br/>Chat, Tutor, SAT, Essay]
    ROLE -->|PARENT| DASH_P[Dashboard Parent<br/>Suivi académique]
    ROLE -->|UNIVERSITY_ADMIN| DASH_U[Dashboard Admin Univ<br/>Upload documents]
    ROLE -->|ADMIN| DASH_A[Dashboard Admin<br/>Gestion système]

    DASH_S --> FEATURES_S[Accès fonctionnalités étudiant]
    DASH_P --> FEATURES_P[Accès suivi enfant]
    DASH_U --> FEATURES_U[Accès gestion documents]
    DASH_A --> FEATURES_A[Accès gestion complète]
```

---

## 8. Diagrammes de cas d'utilisation par rôle

### 8.1 Cas d'utilisation — Étudiant

```mermaid
graph LR
    STUDENT((Étudiant))

    UC1[S'authentifier]
    UC2[Chat RAG<br/>avec documents universitaires]
    UC3[Demander au tuteur IA]
    UC4[Évaluer dissertation]
    UC5[Pratiquer questions SAT]
    UC6[Rechercher universités]
    UC7[Uploader relevé de notes]
    UC8[Consulter historique<br/>de conversations]
    UC9[Voir son profil académique]

    STUDENT --> UC1
    STUDENT --> UC2
    STUDENT --> UC3
    STUDENT --> UC4
    STUDENT --> UC5
    STUDENT --> UC6
    STUDENT --> UC7
    STUDENT --> UC8
    STUDENT --> UC9

    UC2 -.->|include| RAG[Recherche vectorielle<br/>+ Génération LLM]
    UC7 -.->|extend| OCR[Extraction OCR<br/>+ Analyse IA]
```

### 8.2 Cas d'utilisation — Parent

```mermaid
graph LR
    PARENT((Parent))

    UC1[S'authentifier]
    UC2[Consulter progression<br/>de son enfant]
    UC3[Voir GPA et notes]
    UC4[Voir historique<br/>transcripts]
    UC5[Recevoir notifications<br/>académiques]

    PARENT --> UC1
    PARENT --> UC2
    PARENT --> UC3
    PARENT --> UC4
    PARENT --> UC5

    UC2 -.->|include| DATA[Lecture données<br/>étudiant associé]
```

### 8.3 Cas d'utilisation — Administrateur Université

```mermaid
graph LR
    UNIADMIN((Admin Université))

    UC1[S'authentifier]
    UC2[Uploader document PDF]
    UC3[Indexer document<br/>pour le RAG]
    UC4[Gérer documents]
    UC5[Consulter documents<br/>uploadés]
    UC6[Supprimer document]

    UNIADMIN --> UC1
    UNIADMIN --> UC2
    UNIADMIN --> UC4
    UNIADMIN --> UC5
    UNIADMIN --> UC6

    UC2 -.->|include| STORE[Stockage MinIO]
    UC2 -.->|include| EXTRACT[Extraction texte]
    UC2 -.->|include| EMBED[Génération embeddings]
    UC2 -.->|include| INDEX[Indexation pgvector]
    UC3 -.->|include| EMBED
```

### 8.4 Cas d'utilisation — Administrateur Système

```mermaid
graph LR
    ADMIN((Admin Système))

    UC1[S'authentifier]
    UC2[Gérer utilisateurs]
    UC3[Gérer documents]
    UC4[Uploader documents]
    UC5[Superviser système]
    UC6[Consulter logs<br/>et métriques]

    ADMIN --> UC1
    ADMIN --> UC2
    ADMIN --> UC3
    ADMIN --> UC4
    ADMIN --> UC5
    ADMIN --> UC6

    UC5 -.->|include| PROM[Prometheus]
    UC6 -.->|include| GRAF[Grafana]
```

---

## 9. Diagrammes de séquence

### 9.1 Séquence — Authentification (Login)

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant FE as Frontend
    participant BE as Backend NestJS
    participant DB as PostgreSQL
    participant JWT as JwtService

    U->>FE: Saisit email + mot de passe
    FE->>BE: POST /auth/login {email, password}
    BE->>DB: SELECT user WHERE email
    DB-->>BE: User record
    BE->>BE: bcrypt.compare(password, hash)
    alt Mot de passe valide
        BE->>JWT: signAsync({sub, email, role})
        JWT-->>BE: access_token + refresh_token
        BE-->>FE: 200 {access_token, refresh_token}
        FE->>FE: Stocke token (localStorage)
        FE-->>U: Redirige vers Dashboard
    else Mot de passe invalide
        BE-->>FE: 401 Unauthorized
        FE-->>U: Affiche erreur
    end
```

### 9.2 Séquence — Chat RAG (Question étudiant)

```mermaid
sequenceDiagram
    participant S as Étudiant
    participant FE as Frontend
    participant BE as Backend NestJS
    participant EMB as EmbeddingService
    participant NIM as NVIDIA NIM API
    participant PG as PostgreSQL + pgvector
    participant AI as AiService

    S->>FE: Pose une question
    FE->>BE: POST /chat {question, conversationId?}
    BE->>BE: JwtAuthGuard vérifie le token

    BE->>EMB: searchSimilarChunks(question, limit=3)
    EMB->>NIM: POST /embeddings {input: question}
    NIM-->>EMB: questionVector [float...]
    EMB->>PG: SELECT chunks ORDER BY vector <=> questionVector LIMIT 3
    PG-->>EMB: Top-3 chunks + similarity score
    EMB-->>BE: similarChunks [{chunkText, documentName, page, similarity}]

    BE->>AI: generateResponse(question, context)
    AI->>NIM: POST /chat/completions {model: llama-3.1-8b, messages: [system+context, user]}
    NIM-->>AI: Réponse générée
    AI-->>BE: answer string

    BE->>PG: INSERT Message (USER, question)
    BE->>PG: INSERT Message (ASSISTANT, answer, sources)
    BE-->>FE: {answer, sources, conversationId}
    FE-->>S: Affiche réponse + sources citées
```

### 9.3 Séquence — Upload et indexation de document

```mermaid
sequenceDiagram
    participant A as Admin Université
    participant FE as Frontend
    participant BE as Backend NestJS
    participant MINIO as MinIO
    participant PDF as pdf-parse
    participant EMB as EmbeddingService
    participant NIM as NVIDIA NIM
    participant PG as PostgreSQL

    A->>FE: Sélectionne un PDF
    FE->>BE: POST /documents/upload (multipart, JWT)
    BE->>BE: JwtAuthGuard + RolesGuard (UNIVERSITY_ADMIN, ADMIN)

    BE->>MINIO: putObject(bucket, fileName, buffer)
    MINIO-->>BE: filePath

    BE->>PDF: parse(file.buffer)
    PDF-->>BE: text extrait
    BE->>BE: cleanText(text)
    BE->>BE: chunkText(text, 1000, 200) → chunks[]

    BE->>PG: INSERT Document {name, path, content, uploadedById}
    PG-->>BE: documentId

    loop Pour chaque chunk
        BE->>EMB: generateAndStore(documentId, chunks)
        EMB->>NIM: POST /embeddings {input: chunk.text}
        NIM-->>EMB: vector [float...]
        EMB->>PG: INSERT Embedding {documentId, chunkIndex, chunkText, vector}
    end

    BE-->>FE: {message: "Document uploaded", documentId}
    FE-->>A: Confirmation succès
```

### 9.4 Séquence — Analyse de relevé de notes (Transcript)

```mermaid
sequenceDiagram
    participant S as Étudiant
    participant FE as Frontend
    participant BE as Backend NestJS
    participant MINIO as MinIO
    participant PDF as pdf-parse
    participant AI as AiService
    participant NIM as NVIDIA NIM
    participant PG as PostgreSQL

    S->>FE: Upload PDF transcript
    FE->>BE: POST /api/transcripts/upload (multipart, JWT)
    BE->>BE: RolesGuard (STUDENT, ADMIN)

    BE->>PG: SELECT Student WHERE userId
    PG-->>BE: student record

    BE->>MINIO: putObject(file)
    MINIO-->>BE: filePath

    BE->>PDF: parse(file.buffer)
    PDF-->>BE: text extrait

    BE->>AI: generateResponse(prompt extraction JSON)
    AI->>NIM: POST /chat/completions {prompt: "Extraie GPA, cours, notes en JSON"}
    NIM-->>AI: {student, gpa, courses[]}
    AI-->>BE: JSON string

    BE->>BE: Parse JSON (regex extract + JSON.parse)
    BE->>PG: INSERT Transcript {studentId, filePath, gpa, jsonResult}
    PG-->>BE: transcript record

    BE-->>FE: {transcript: {id, gpa, jsonResult}}
    FE-->>S: Affiche GPA + cours extraits
```

### 9.5 Séquence — Évaluation de dissertation

```mermaid
sequenceDiagram
    participant S as Étudiant
    participant FE as Frontend
    participant BE as Backend NestJS
    participant AI as AiService
    participant NIM as NVIDIA NIM

    S->>FE: Soumet texte de dissertation
    FE->>BE: POST /api/essay/evaluate {text, JWT}
    BE->>BE: JwtAuthGuard

    BE->>AI: generateResponse(prompt évaluation)
    AI->>NIM: POST /chat/completions {system: "Évalue sur 10, corrige, feedback"}
    NIM-->>AI: Note + corrections + feedback
    AI-->>BE: feedback string

    BE-->>FE: {feedback}
    FE-->>S: Affiche note + corrections
```

---

## 10. Diagrammes d'activité

### 10.1 Activité — Processus RAG complet

```mermaid
flowchart TD
    START([Début: Question étudiant]) --> AUTH[Vérifier JWT]
    AUTH -->|Invalide| ERR1[401 Unauthorized]
    AUTH -->|Valide| EMB[ Générer embedding de la question<br/>NVIDIA nv-embedqa-e5-v5]

    EMB --> SEARCH[Recherche similarité cosinus<br/>dans pgvector]
    SEARCH --> CHECK{Chunks trouvés?}
    CHECK -->|Non| NOCTX[Générer sans contexte]
    CHECK -->|Oui| CTX[Assembler contexte<br/>Top-3 chunks]

    CTX --> GEN[Envoyer au LLM<br/>llama-3.1-8b-instruct<br/>avec system prompt + contexte]
    NOCTX --> GEN
    GEN --> RESP[Réponse LLM]

    RESP --> SAVE_Q[Sauvegarder message USER]
    SAVE_Q --> SAVE_A[Sauvegarder message ASSISTANT<br/>+ sources JSON]
    SAVE_A --> RETURN[Retourner réponse + sources]
    RETURN --> END([Fin])
```

### 10.2 Activité — Upload et indexation document

```mermaid
flowchart TD
    START([Début: Upload PDF]) --> AUTH[Vérifier JWT + Rôle<br/>UNIVERSITY_ADMIN ou ADMIN]
    AUTH -->|Refusé| ERR[403 Forbidden]
    AUTH -->|Autorisé| VALID[Valider fichier<br/>PDF only, max 10MB]

    VALID -->|Invalide| ERR2[400 Bad Request]
    VALID -->|Valide| UPLOAD[Upload vers MinIO]

    UPLOAD --> EXTRACT[Extraction texte<br/>pdf-parse]
    EXTRACT --> CLEAN[Nettoyage texte<br/>suppression espaces]
    CLEAN --> CHUNK[Découpage en chunks<br/>1000 chars, 200 overlap]

    CHUNK --> LOOP{Chunks restants?}
    LOOP -->|Oui| EMBED[Générer embedding<br/>NVIDIA NIM]
    EMBED --> STORE[Insérer dans pgvector<br/>Embedding table]
    STORE --> LOOP
    LOOP -->|Non| SAVE_DOC[Sauvegarder Document<br/>en base]
    SAVE_DOC --> DONE([Fin: Document indexé])
```

### 10.3 Activité — Authentification et routing par rôle

```mermaid
flowchart TD
    START([Utilisateur accède]) --> LOGIN{A un token JWT?}
    LOGIN -->|Non| PAGE_LOGIN[Page de connexion]
    LOGIN -->|Oui| VERIFY[Vérifier token]

    VERIFY -->|Invalide| PAGE_LOGIN
    VERIFY -->|Valide| ROLE{Rôle utilisateur?}

    ROLE -->|STUDENT| DASH_S[Dashboard Étudiant<br/>Chat, Tutor, SAT, Essay]
    ROLE -->|PARENT| DASH_P[Dashboard Parent<br/>Suivi académique]
    ROLE -->|UNIVERSITY_ADMIN| DASH_U[Dashboard Admin Univ<br/>Upload documents]
    ROLE -->|ADMIN| DASH_A[Dashboard Admin<br/>Gestion système]

    DASH_S --> FEATURES_S[Accès fonctionnalités étudiant]
    DASH_P --> FEATURES_P[Accès suivi enfant]
    DASH_U --> FEATURES_U[Accès gestion documents]
    DASH_A --> FEATURES_A[Accès gestion complète]
```

---

## 11. Diagramme de classes

```mermaid
classDiagram
    direction TB

    class PrismaService {
        +prisma: PrismaClient
        +onModuleInit(): void
    }

    class JwtService {
        +sign(payload): string
        +verify(token): JwtPayload
    }

    class MinioService {
        +onModuleInit(): void
        +uploadFile(bucket, name, data): string
        +getFileUrl(bucket, name): string
    }

    class AIProviderInterface {
        <<interface>>
        +generateText(prompt, systemPrompt?): string
        +generateEmbeddings(text): number[]
    }

    class NvidiaNimProvider {
        -apiKey: string
        -baseUrl: string
        -llmModel: string
        -embedModel: string
        +generateText(prompt, systemPrompt?): string
        +generateEmbeddings(text): number[]
    }

    AIProviderInterface <|.. NvidiaNimProvider : implements

    class AuthService {
        +prisma: PrismaService
        +jwtService: JwtService
        +register(dto: RegisterDto): TokenResponse
        +login(dto: LoginDto): TokenResponse
        +refresh(token: string): TokenResponse
        -generateTokens(userId, email, role): TokenResponse
    }

    AuthService --> PrismaService
    AuthService --> JwtService

    class AiService {
        -aiProvider: AIProviderInterface
        +generateResponse(prompt, context?): string
    }

    AiService --> AIProviderInterface

    class EmbeddingService {
        +prisma: PrismaService
        -aiProvider: AIProviderInterface
        +generateAndStore(documentId, chunks): void
        +searchSimilarChunks(question, limit): Chunk[]
    }

    EmbeddingService --> PrismaService
    EmbeddingService --> AIProviderInterface

    class ChatService {
        +prisma: PrismaService
        +embeddingService: EmbeddingService
        +aiService: AiService
        +chat(userId, question, conversationId?): ChatResponse
        +listConversations(userId): Conversation[]
        +getConversation(userId, conversationId): Conversation
    }

    ChatService --> PrismaService
    ChatService --> EmbeddingService
    ChatService --> AiService

    class DocumentService {
        +prisma: PrismaService
        +minioService: MinioService
        +embeddingService: EmbeddingService
        +processAndUploadDocument(file, userId): DocumentResponse
        -cleanText(text): string
        -chunkText(text, size, overlap): Chunk[]
    }

    DocumentService --> PrismaService
    DocumentService --> MinioService
    DocumentService --> EmbeddingService

    class TranscriptService {
        +prisma: PrismaService
        +minioService: MinioService
        +aiService: AiService
        +analyzeTranscript(file, userId): Transcript
    }

    TranscriptService --> PrismaService
    TranscriptService --> MinioService
    TranscriptService --> AiService

    class EssayService {
        +aiService: AiService
        +evaluateEssay(text): EssayFeedback
    }

    EssayService --> AiService

    class SatService {
        +aiService: AiService
        +generateQuestion(topic): SatQuestion
        +evaluateAnswer(question, answer): SatFeedback
    }

    SatService --> AiService

    class TutorService {
        +aiService: AiService
        +askTutor(question): TutorAnswer
    }

    TutorService --> AiService

    class SearchService {
        +aiService: AiService
        +embeddingService: EmbeddingService
        +searchUniversities(query): SearchResult
    }

    SearchService --> AiService
    SearchService --> EmbeddingService
    MinioService ..> AIProviderInterface
    PrismaService ..> AIProviderInterface
    NvidiaNimProvider ..|> AIProviderInterface

    AuthService --> JwtStrategy
    JwtStrategy --> PrismaService
    JwtAuthGuard --> JwtStrategy
```

---

## 12. Diagramme entité-association (MCD)

```mermaid
erDiagram
    USER ||--o| STUDENT : "a (si STUDENT)"
    USER ||--o{ DOCUMENT : "upload"
    USER ||--o{ CONVERSATION : "possède"
    STUDENT ||--o{ TRANSCRIPT : "a"
    DOCUMENT ||--o{ EMBEDDING : "contient"
    CONVERSATION ||--o{ MESSAGE : "contient"

    USER {
        string id PK "cuid()"
        string email UK
        string password "bcrypt hash"
        enum role "STUDENT|PARENT|UNIVERSITY_ADMIN|ADMIN"
        datetime createdAt
        datetime updatedAt
    }

    STUDENT {
        string id PK "cuid()"
        string userId FK
        string university "nullable"
        string level "nullable"
        float gpa "nullable"
    }

    DOCUMENT {
        string id PK "cuid()"
        string name
        string path "MinIO path"
        text content "nullable"
        string uploadedById FK
        datetime createdAt
    }

    EMBEDDING {
        string id PK "cuid()"
        string documentId FK
        int chunkIndex
        text chunkText
        vector vector "pgvector"
        int page "nullable"
        int paragraph "nullable"
    }

    CONVERSATION {
        string id PK "cuid()"
        string userId FK
        string title "nullable"
        datetime createdAt
    }

    MESSAGE {
        string id PK "cuid()"
        string conversationId FK
        enum role "USER|ASSISTANT"
        text content
        json sources "nullable"
        datetime createdAt
    }

    TRANSCRIPT {
        string id PK "cuid()"
        string studentId FK
        string filePath
        float gpa "nullable"
        json jsonResult "cours, notes extraites"
        datetime createdAt
    }
```

### 12.1 Règles de gestion

| Règle | Description |
|---|---|
| RG-01 | Un `USER` avec le rôle `STUDENT` a obligatoirement un et un seul `STUDENT` |
| RG-02 | Un `USER` avec `PARENT`, `UNIVERSITY_ADMIN` ou `ADMIN` n'a pas de `STUDENT` |
| RG-03 | Un `DOCUMENT` est uploadé par un `USER` de rôle `UNIVERSITY_ADMIN` ou `ADMIN` |
| RG-04 | Un `DOCUMENT` possède de 0 à N `EMBEDDING` (un par chunk) |
| RG-05 | Une `CONVERSATION` appartient à un seul `USER` |
| RG-06 | Une `CONVERSATION` contient de 1 à N `MESSAGE` |
| RG-07 | Un `MESSAGE` avec rôle `ASSISTANT` peut avoir un `sources` JSON (citations RAG) |
| RG-08 | Un `TRANSCRIPT` appartient à un seul `STUDENT` |
| RG-09 | Le champ `vector` de `EMBEDDING` utilise le type `vector` de pgvector |

---

## 13. Choix du service OCR

### 13.1 Problématique

Les relevés de notes et documents universitaires sont au format PDF. Pour les analyser avec l'IA, il faut d'abord extraire le texte. Deux approches étaient possibles :

| Approche | Avantages | Inconvénients |
|---|---|---|
| **Bibliothèque Node.js (pdf-parse)** | Intégration native, pas de service supplémentaire | Performances limitées, moins précis sur PDF complexes |
| **Microservice Python (PyMuPDF)** | Meilleure extraction, écosystème Python riche en OCR, scalable indépendamment | Service supplémentaire à maintenir |

### 13.2 Solution retenue : Microservice Python FastAPI + PyMuPDF

```mermaid
graph LR
    subgraph "OCR Pipeline"
        PDF[PDF entrant] --> FITZ[PyMuPDF / fitz]
        FITZ --> EXTRACT[Extraction texte<br/>page par page]
        EXTRACT --> TEXT[Texte brut]
        TEXT --> JSON[Retour JSON<br/>{text: string}]
    end

    subgraph "Pourquoi PyMuPDF?"
        P1[Haute performance<br/>C extension]
        P2[Précision sur PDF<br/>text-based]
        P3[Pas de dépendance<br/>système lourde]
        P4[Support multi-page<br/>et métadonnées]
    end
```

### 13.3 Architecture du service OCR

```
services/ocr-service/
├── Dockerfile          # Image Python 3.10-slim
├── main.py             # Endpoint FastAPI POST /extract-text
└── requirements.txt    # fastapi, uvicorn, PyMuPDF, python-multipart
```

**Endpoint** : `POST /extract-text`
- **Input** : fichier PDF (multipart/form-data)
- **Output** : `{ "text": "contenu extrait page par page" }`
- **Port** : 8000

### 13.4 Justification technique

1. **PyMuPDF (fitz)** : Bibliothèque C optimisée, 10x plus rapide que pdf-parse pour les gros PDF
2. **FastAPI** : Framework async Python avec validation automatique, documentation Swagger native, performances proches de Node.js
3. **Séparation des préoccupations** : Le backend NestJS se concentre sur la logique métier ; le service Python gère l'extraction OCR
4. **Scalabilité** : Le service OCR peut être répliqué indépendamment si le volume de PDF augmente
5. **Extensibilité** : PyMuPDF peut être complété par pytesseract (OCR sur images) pour les PDF scannés

> **Note** : Dans l'état actuel, le backend NestJS utilise également `pdf-parse` directement pour l'extraction de texte des documents universitaires. Le service OCR Python est disponible pour les cas nécessitant une extraction plus robuste (PDF scannés, documents complexes).

---

## 14. Choix du RAG (Retrieval Augmented Generation)

### 14.1 Problématique

Les LLM (Large Language Models) ont trois limitations majeures :
1. **Hallucinations** : Ils peuvent inventer des réponses
2. **Pas de données privées** : Ils ne connaissent pas les documents internes de l'université
3. **Pas de sources** : Ils ne citent pas leurs sources

### 14.2 Solution RAG

Le **RAG (Retrieval Augmented Generation)** résout ces problèmes en :
1. **Retrouvant** les passages pertinents dans une base de connaissances
2. **Augmentant** le prompt du LLM avec ce contexte
3. **Générant** une réponse basée uniquement sur le contexte fourni

### 14.3 Architecture RAG d'EduAI

```mermaid
graph TB
    subgraph "Phase 1: Indexation (Offline)"
        I1[Document PDF] --> I2[Extraction texte]
        I2 --> I3[Chunking<br/>1000 chars, 200 overlap]
        I3 --> I4[Embedding<br/>nv-embedqa-e5-v5]
        I4 --> I5[(Stockage pgvector)]
    end

    subgraph "Phase 2: Retrieval (Online)"
        R1[Question utilisateur] --> R2[Embedding question<br/>nv-embedqa-e5-v5]
        R2 --> R3[Similarity Search<br/>cosine distance <=>]
        R3 --> R4[Top-3 chunks pertinents]
    end

    subgraph "Phase 3: Generation (Online)"
        G1[System Prompt:<br/>Réponds selon le contexte] --> G2[Contexte:<br/>Top-3 chunks]
        G2 --> G3[Question utilisateur]
        G3 --> G4[LLM llama-3.1-8b-instruct]
        G4 --> G5[Réponse + sources]
    end

    I5 -.->|recherche| R3
    R4 -.->|alimente| G2
```

### 14.4 Choix techniques du RAG

| Composant | Choix | Justification |
|---|---|---|
| **Base vectorielle** | pgvector (PostgreSQL) | Pas de service externe supplémentaire. Cohérence transactionnelle avec les documents. Recherche cosinus (`<=>`) native |
| **Modèle d'embedding** | `nvidia/nv-embedqa-e5-v5` | Optimisé pour QA (Question Answering). Dimension adaptée. Via NVIDIA NIM API |
| **Modèle de génération** | `meta/llama-3.1-8b-instruct` | Modèle open-source performant. 8B paramètres = bon équilibre qualité/latence. Temperature 0.2 pour des réponses factuelles |
| **Chunking** | 1000 caractères, 200 overlap | Équilibre entre granularité (précision) et contexte suffisant. L'overlap évite de couper des idées en deux |
| **Top-K** | 3 chunks | Suffisant pour le contexte sans dépasser la fenêtre du modèle. Limite la latence |
| **Similarité** | Cosine distance (`<=>`) | Standard pour les embeddings. Mesure l'angle entre vecteurs, insensible à la magnitude |

### 14.5 Formule de similarité cosinus

$$\text{similarity}(A, B) = 1 - \text{cosine\_distance}(A, B) = \frac{A \cdot B}{\|A\| \times \|B\|}$$

Plus la similarité est proche de 1, plus les vecteurs (et donc les textes) sont sémantiquement proches.

### 14.6 Avantages du RAG dans EduAI

| Avantage | Implémentation |
|---|---|
| **Pas d'hallucination** | Le system prompt indique : "Réponds uniquement en te basant sur ce contexte. Si la réponse n'y est pas, dis-le." |
| **Sources citées** | Chaque réponse inclut les sources (document, page, paragraphe, score de similarité) |
| **Connaissances à jour** | Les admins peuvent uploader de nouveaux documents à tout moment, ils sont immédiatement indexés |
| **Pas de fine-tuning** | Pas besoin de réentraîner le modèle. L'ajout de connaissances = upload de document |
| **Coût maîtrisé** | On ne paie que les embeddings (indexation) + les requêtes LLM (génération) |

---

## 15. Structure du projet

```
eduai-platform/
├── docker-compose.yml          # Orchestration de tous les services
├── docker-compose.override.yml# Overrides pour dev
├── docker/
│   └── prometheus.yml          # Configuration Prometheus
├── database/
│   └── init.sql                # Script d'initialisation BDD
├── docs/
│   ├── architecture.md         # Documentation architecture
│   └── system-design.md        # Design système
├── backend/                    # API NestJS
│   ├── Dockerfile
│   ├── prisma/
│   │   └── schema.prisma       # Schéma de base de données
│   └── src/
│       ├── main.ts             # Point d'entrée + Swagger
│       ├── app.module.ts       # Module racine
│       ├── ai/                 # Module IA (RAG, embeddings)
│       │   ├── ai.module.ts
│       │   ├── ai.service.ts          # Génération de texte
│       │   ├── embedding.service.ts  # Embeddings + similarity search
│       │   ├── interfaces/
│       │   │   └── ai-provider.interface.ts
│       │   └── providers/
│       │       └── nvidia-nim.provider.ts
│       ├── auth/               # Authentification JWT
│       │   ├── auth.controller.ts
│       │   ├── auth.service.ts
│       │   ├── jwt.strategy.ts
│       │   ├── jwt-auth.guard.ts
│       │   ├── roles.guard.ts
│       │   ├── roles.decorator.ts
│       │   └── dto/
│       ├── chat/               # Chat RAG
│       │   ├── chat.controller.ts
│       │   ├── chat.service.ts
│       │   └── dto/
│       ├── document/           # Upload + indexation documents
│       │   ├── document.controller.ts
│       │   ├── document.service.ts
│       │   └── minio.service.ts
│       ├── essay/              # Évaluation dissertations
│       ├── sat/                # Questions SAT
│       ├── search/             # Recherche sémantique
│       ├── transcript/         # Analyse relevés de notes
│       ├── tutor/              # Tuteur IA personnalisé
│       └── prisma/             # Service Prisma
├── frontend/                   # Application Next.js
│   ├── Dockerfile
│   └── src/
│       ├── app/                # Pages (App Router)
│       │   ├── page.tsx              # Landing page
│       │   ├── login/page.tsx        # Connexion
│       │   ├── register/page.tsx     # Inscription
│       │   └── dashboard/
│       │       ├── student/page.tsx
│       │       ├── parent/page.tsx
│       │       ├── university-admin/page.tsx
│       │       └── admin/page.tsx
│       ├── components/
│       │   ├── DashboardLayout.tsx   # Layout sidebar
│       │   ├── Header.tsx
│       │   └── Footer.tsx
│       └── lib/
│           └── api.ts                # Client API Axios
└── services/
    └── ocr-service/           # Microservice OCR Python
        ├── Dockerfile
        ├── main.py            # FastAPI endpoint
        └── requirements.txt
```

---

## 16. Installation et déploiement

### 16.1 Prérequis

- Docker 24+
- Docker Compose 2.20+
- NVIDIA API Key (pour l'IA) — [Obtenir une clé](https://build.nvidia.com/)

### 16.2 Variables d'environnement

Créer un fichier `.env` à la racine :

```env
# AI
NVIDIA_API_KEY=nvapi-xxxxxxxxxxxx
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
NVIDIA_LLM_MODEL=meta/llama-3.1-8b-instruct
NVIDIA_EMBEDDING_MODEL=nvidia/nv-embedqa-e5-v5

# JWT
JWT_SECRET=your_super_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/eduai

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=eduai-documents
```

### 16.3 Démarrage avec Docker Compose

```bash
# Cloner le projet
git clone <repo-url>
cd eduai-platform

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec votre NVIDIA_API_KEY

# Lancer tous les services
docker-compose up -d

# Exécuter les migrations Prisma
docker-compose exec backend npx prisma migrate dev --name init

# Vérifier les services
docker-compose ps
```

### 16.4 Accès aux services

| Service | URL | Port |
|---|---|---|
| Frontend | http://localhost:3001 | 3001 |
| Backend API | http://localhost:3000 | 3000 |
| Swagger Docs | http://localhost:3000/api/docs | 3000 |
| OCR Service | http://localhost:8000 | 8000 |
| MinIO Console | http://localhost:9001 | 9001 |
| RabbitMQ Management | http://localhost:15672 | 15672 |
| Prometheus | http://localhost:9090 | 9090 |
| Grafana | http://localhost:3002 | 3002 |
| PostgreSQL | localhost:5432 | 5432 |
| Redis | localhost:6379 | 6379 |

### 16.5 Développement local (sans Docker)

```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run start:dev

# Frontend
cd frontend
npm install
npm run dev

# OCR Service
cd services/ocr-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

---

## 17. API Reference

### 17.1 Authentification

| Méthode | Endpoint | Description | Rôle |
|---|---|---|---|
| POST | `/auth/register` | Inscription | Public |
| POST | `/auth/login` | Connexion | Public |
| POST | `/auth/refresh` | Rafraîchir le token | Authentifié |

### 17.2 Chat RAG

| Méthode | Endpoint | Description | Rôle |
|---|---|---|---|
| POST | `/chat` | Poser une question (RAG) | Authentifié |
| GET | `/chat/conversations` | Lister les conversations | Authentifié |
| GET | `/chat/conversations/:id` | Voir une conversation | Authentifié |

### 17.3 Documents

| Méthode | Endpoint | Description | Rôle |
|---|---|---|---|
| POST | `/documents/upload` | Upload PDF + indexation RAG | UNIVERSITY_ADMIN, ADMIN |

### 17.4 Transcripts

| Méthode | Endpoint | Description | Rôle |
|---|---|---|---|
| POST | `/api/transcripts/upload` | Upload + analyse relevé de notes | STUDENT, ADMIN |

### 17.5 Tuteur IA

| Méthode | Endpoint | Description | Rôle |
|---|---|---|---|
| POST | `/api/tutor/ask` | Poser une question au tuteur | Authentifié |

### 17.6 Évaluation de dissertations

| Méthode | Endpoint | Description | Rôle |
|---|---|---|---|
| POST | `/api/essay/evaluate` | Évaluer une dissertation | Authentifié |

### 17.7 Questions SAT

| Méthode | Endpoint | Description | Rôle |
|---|---|---|---|
| POST | `/api/sat/generate` | Générer une question SAT | Authentifié |
| POST | `/api/sat/evaluate` | Évaluer une réponse SAT | Authentifié |

### 17.8 Recherche sémantique

| Méthode | Endpoint | Description | Rôle |
|---|---|---|---|
| GET | `/api/search?q=query` | Recherche sémantique | Authentifié |

### 17.9 OCR Service

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/extract-text` | Extraire le texte d'un PDF |

---

## 18. Sécurité

### 18.1 Authentification

- **JWT** (JSON Web Tokens) avec access token (15 min) + refresh token (7 jours)
- **bcrypt** pour le hachage des mots de passe (cost factor 10)
- **Passport.js** avec stratégie JWT

### 18.2 Autorisation

- **Role-Based Access Control (RBAC)** avec 4 rôles : `STUDENT`, `PARENT`, `UNIVERSITY_ADMIN`, `ADMIN`
- **JwtAuthGuard** : vérifie la validité du token sur toutes les routes protégées
- **RolesGuard** : vérifie que l'utilisateur a le rôle requis pour l'action
- **@Roles() decorator** : déclare les rôles autorisés sur chaque endpoint

### 18.3 Validation

- **class-validator** : validation des DTOs côté serveur
- **ValidationPipe** avec `whitelist: true` : strip les propriétés non déclarées
- **File validation** : PDF only, max 10MB

---

## 19. Monitoring et Observabilité

```mermaid
graph LR
    BE[Backend NestJS] -->|expose /metrics| PROM[Prometheus<br/>:9090]
    PROM -->|datasource| GRAF[Grafana<br/>:3002]
    GRAF -->|dashboards| TEAM[Équipe DevOps]
```

- **Prometheus** : scrape les métriques du backend toutes les 15 secondes
- **Grafana** : dashboards de visualisation (latence API, taux d'erreur, throughput)
- **Logs** : `console.error` dans les services NestJS pour le debugging

---

## 20. Roadmap

- [ ] OCR sur PDF scannés (pytesseract + préprocessing d'image)
- [ ] Streaming des réponses LLM (Server-Sent Events)
- [ ] Notifications temps réel pour les parents (WebSockets)
- [ ] Multi-langue (i18n)
- [ ] Tests de charge (k6)
- [ ] Déploiement Kubernetes (Helm charts)
- [ ] Fine-tuning du modèle sur les données universitaires
- [ ] Système de feedback utilisateur sur les réponses RAG

---

## 21. Licence

Ce projet est un projet académique. Tous droits réservés.

---

> **Document rédigé selon les standards d'architecture logicielle**
> Ce README sert de référence unique pour comprendre l'ensemble de la solution EduAI :
> choix technologiques, architecture, diagrammes UML, pipeline RAG/OCR, et déploiement.
"# edutest" 
