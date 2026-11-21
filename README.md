# RAGVerse AI

A comprehensive Retrieval-Augmented Generation (RAG) experimentation platform for building, comparing, evaluating, and analyzing multiple RAG architectures on a common knowledge base.

---

## Overview

RAGVerse AI is a full-stack research and experimentation platform designed to study and benchmark different Retrieval-Augmented Generation (RAG) techniques.

The platform enables users to:

- Upload and process PDF documents
- Create searchable vector databases
- Compare multiple RAG architectures
- Visualize retrieval pipelines
- Evaluate answer quality
- Track experiments
- Manage datasets
- Export benchmark results

The project provides a unified environment for understanding how different retrieval and reasoning strategies affect answer quality.

---

## Key Features

### Document Processing

- PDF Upload
- PDF Text Extraction
- Automatic Chunking
- Embedding Generation
- ChromaDB Storage

### Retrieval-Augmented Generation

Implemented RAG architectures:

1. Naive RAG
2. Hybrid RAG
3. Fusion RAG
4. Graph RAG
5. MultiHop RAG
6. ReRank RAG
7. Adaptive RAG
8. Agentic RAG
9. Self-RAG
10. Corrective RAG

### Evaluation & Benchmarking

- Benchmark Analytics
- RAG Comparison Dashboard
- Pipeline Explorer
- Quality Leaderboard
- Performance Metrics

### Experiment Management

- Save Experiments
- View Experiment Details
- Dataset Manager
- Export Results to JSON
- Export Results to CSV

### Visualization

- Architecture Dashboard
- Pipeline Explorer
- Benchmark Charts
- RAG Flow Analysis

---

## System Architecture

```text
User
 │
 ▼
React Frontend
 │
 ▼
FastAPI Backend
 │
 ├──────── Upload API
 │                │
 │                ▼
 │          PDF Loader
 │                │
 │                ▼
 │           Chunking
 │                │
 │                ▼
 │         Embeddings
 │                │
 │                ▼
 │           ChromaDB
 │
 ├──────── Query API
 │                │
 │                ▼
 │         Selected RAG
 │                │
 │                ▼
 │              LLM
 │                │
 │                ▼
 │           Response
 │
 ├──────── Evaluation Engine
 │
 ├──────── Experiment Manager
 │
 ├──────── Dataset Manager
 │
 └──────── Export Engine
```

Indexing happens once per uploaded PDF: the text is extracted, split into 500-character chunks with 50 characters of overlap, embedded, and stored in ChromaDB. All 10 pipelines then query that same index, and every pipeline returns the same response shape (answer, retrieved chunks, pipeline steps, timings), so the UI can display and compare any of them.

---

## How the RAG Pipelines Differ

| Pipeline | What it does |
|---|---|
| Naive | Dense retrieval of the top 3 chunks, then answers from them |
| Hybrid | Dense top 3 plus BM25 keyword top 3, merged and deduplicated |
| Fusion | Runs 5 variations of the question and merges the results with Reciprocal Rank Fusion |
| Graph | Builds an entity graph (spaCy + NetworkX) from the top 10 chunks and adds entity connections to the context |
| Multi-hop | Retrieves, asks the LLM for a follow-up search query, retrieves again, and merges both hops |
| Rerank | Retrieves 8 candidates and reorders them with a cross-encoder, keeping the top 5 |
| Adaptive | Classifies the question and routes it to Naive, Fusion or Multi-hop |
| Agentic | Decides a strategy from the question and routes it to Adaptive, Hybrid or Naive |
| Self-RAG | Answers, checks whether the answer signals missing information, and if so retrieves more (dense + BM25) and answers again |
| Corrective | If any dense result scores below 0.3, adds BM25 results before answering |

All pipelines are instructed to answer only from the retrieved context.

---

## Tech Stack

| Layer | Choice |
|---|---|
| API | FastAPI + Uvicorn |
| PDF parsing | pypdf |
| Chunking | LangChain `RecursiveCharacterTextSplitter` |
| Embeddings | `all-MiniLM-L6-v2` (384-dimensional, runs locally) |
| Vector store | ChromaDB (persistent, on disk) |
| Keyword search | `rank_bm25` |
| Reranking | Cross-encoder `ms-marco-MiniLM-L-6-v2` |
| Graph | spaCy NER + NetworkX |
| LLM | `openai/gpt-oss-120b` on Groq (OpenAI-compatible API) |
| Evaluation | Latency scoring + LLM-as-judge (relevance, faithfulness, completeness) |
| Frontend | React + Vite + Tailwind CSS + Recharts |
| Persistence | JSON files |

---

## Project Structure

```text
ragverse-ai/
├── backend/
│   ├── app/
│   │   ├── api/           # FastAPI routes (upload, query, evaluation, experiments, ...)
│   │   ├── rag/           # The 10 RAG pipelines + compare_rags
│   │   ├── services/      # PDF loading, chunking, embeddings, ChromaDB, BM25, LLM
│   │   ├── evaluation/    # Latency metrics, LLM judge, benchmark questions
│   │   ├── models/        # Pydantic request/response schemas
│   │   ├── datasets/      # datasets.json (uploaded file records)
│   │   ├── experiments/   # experiments.json (saved experiments)
│   │   ├── config.py      # File and folder paths
│   │   └── main.py        # FastAPI app entry point
│   ├── tests/             # pytest suite
│   ├── .env.example       # Template for your API key
│   ├── requirements.txt
│   └── requirements-dev.txt
└── frontend/
    └── ragverseai/        # React + Vite app
        ├── src/
        │   ├── components/
        │   ├── pages/
        │   └── config.js  # Backend address
        └── .env.example
```

---

## Setup

### Prerequisites

- Python 3.11 or newer
- Node.js (LTS version) from [nodejs.org](https://nodejs.org)
- Git
- A free Groq API key from [console.groq.com](https://console.groq.com/keys)

### 1. Clone the repository

```bash
git clone https://github.com/aniket-pratap-singh/ragverse-AI.git
cd ragverse-AI
```

### 2. Set up the backend

```bash
cd ragverse-ai/backend
python -m venv .venv
```

Activate the virtual environment:

```bash
# Windows (PowerShell)
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate
```

If PowerShell says running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then activate again.

Install the dependencies (this takes a few minutes, mostly for PyTorch):

```bash
pip install -r requirements.txt
```

### 3. Add your API key

Create a `.env` file from the template:

```bash
# Windows
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Open `.env` and replace `your_groq_api_key_here` with your Groq key. The `.env` file is gitignored, so your key is never committed.

### 4. Start the backend

From the `ragverse-ai/backend` folder, with the virtual environment active:

```bash
uvicorn app.main:app --reload --port 8000
```

The first start downloads the embedding model (about 90 MB), so it takes a minute. When the terminal shows `Application startup complete`, check:

- http://127.0.0.1:8000 shows `RAGVerse AI Backend Running`
- http://127.0.0.1:8000/docs shows every API endpoint (interactive Swagger UI)

### 5. Start the frontend

Open a second terminal and leave the backend running:

```bash
cd ragverse-ai/frontend/ragverseai
npm install
npm run dev
```

Open http://localhost:5173.

### 6. Try it

1. Upload a PDF in the **Upload Documents** panel. It should report how many chunks were indexed.
2. Pick a pipeline in **Ask Questions**, type a question about your document, and click **Ask Question**.
3. Choose **Compare RAGs** to run all 10 pipelines side by side, or **Evaluate All RAGs** to score them.

### Optional: use a different backend address

The frontend calls `http://127.0.0.1:8000` by default. To change it, copy `frontend/ragverseai/.env.example` to `.env.local` in the same folder and set `VITE_API_URL`.

---

## Running Tests

```bash
cd ragverse-ai/backend
pip install -r requirements-dev.txt
pytest
```

The tests replace the embedding model and the LLM with small fakes, so they run offline in a few seconds and don't need an API key.

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/upload` | Upload and index a PDF |
| POST | `/query` | Naive RAG |
| POST | `/hybrid-query` | Hybrid RAG |
| POST | `/fusion-query` | Fusion RAG |
| POST | `/graph-query` | Graph RAG |
| POST | `/multihop-query` | Multi-hop RAG |
| POST | `/rerank-query` | Rerank RAG |
| POST | `/adaptive-query` | Adaptive RAG |
| POST | `/agentic-query` | Agentic RAG |
| POST | `/self-query` | Self-RAG |
| POST | `/corrective-query` | Corrective RAG |
| POST | `/compare-rags` | Run all 10 pipelines on one question |
| POST | `/evaluate-all` | Latency and size metrics for 4 pipelines |
| POST | `/evaluate-quality` | LLM-judge scores for Naive RAG |
| POST | `/evaluate-quality-all` | LLM-judge scores for 4 pipelines |
| POST | `/evaluate-quality-benchmark` | Leaderboard over a fixed set of test questions |
| POST | `/save-experiment` | Save a result |
| GET | `/experiments` | List saved experiments |
| GET | `/datasets` | List uploaded files |
| GET | `/export/json`, `/export/csv` | Download saved experiments |
| GET | `/stats` | Counts for the dashboard |

Query and evaluation endpoints (except the benchmark) take a JSON body: `{"query": "your question"}`.

---

## Troubleshooting

| Problem | Likely cause |
|---|---|
| `No module named 'app'` | Uvicorn was started outside `ragverse-ai/backend` |
| `401` / invalid API key | `.env` is missing, misnamed (e.g. `.env.txt`), or the key is wrong |
| `model_decommissioned` | The model in `app/services/llm_service.py` has been retired by Groq; switch `MODEL_NAME` to a current one |
| "Upload failed: Network Error" | The backend isn't running, or the frontend points to the wrong address |
| `429` rate limit | Groq free-tier limit; Compare and the benchmarks make many calls, so wait a minute |
| First Rerank query is slow | It downloads the cross-encoder model (about 90 MB) once |

---

## Notes

- Uploaded PDFs (`uploads/`) and the vector database (`chroma_db/`) are created at runtime and are not committed.
- Uploading a file with the same name again replaces its previous chunks and dataset record.
- The Quality Benchmark uses fixed questions about style transfer (`app/evaluation/benchmark_queries.py`), so it's meaningful when a document on that topic is uploaded. Evaluate All RAGs uses the question you type.