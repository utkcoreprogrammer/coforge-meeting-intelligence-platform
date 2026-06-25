# Enterprise Meeting Intelligence Platform

A high-performance backend data architecture engineered to ingest, normalize, and aggregate multi-source asynchronous data contracts across corporate meeting records. This platform parses raw conversational metrics and operational data packets to serve actionable business intelligence analytics.

## 🚀 Key Architectural Features

* **Dynamic Structural Normalization:** Features a robust case-insensitive validation layer that securely maps varying underlying JSON schemas (such as flattening deeply nested transcript fields like `sentence` and `speaker_id` dynamically).
* **Zero-Downtime Data Architecture:** Engineered using an optimized, low-memory local file-streaming system wrapper to operate with high throughput without requiring complex external database server installations.
* **Decoupled & Portable Design:** Built following modular OOP and REST principles, ensuring the entire processing domain can seamlessly port to an enterprise Java ecosystem (**JAX-RS / Spring Framework**) with zero modifications to data structural contracts.

---

## 🛠️ Tech Stack

* **Runtime Environment:** Node.js
* **Backend Services:** Express.js
* **Data Layer:** Asynchronous Filesystem Stream Storage (JSON Core Engine)

---

## 📦 Project Directory Layout

```text
coforge-meeting-intelligence-platform/
├── interview-assignment/
│   └── dataset/                 # Raw nested multi-source meeting records
├── ingest.js                    # Core ETL & Analytical Aggregation Engine
├── server.js                    # REST API Web Service Layer
├── database.json                # Compiled & normalized flat enterprise schema
├── package.json                 # Node dependency mappings
└── README.md                    # System documentation
