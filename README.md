# Student Radar

Full-stack platform for analyzing student engagement and behavioral profiles.

## Overview

The project combines a Python data pipeline, a NestJS REST API, and a React dashboard. The data is synthetic and is used to demonstrate reproducible data generation, clustering, engagement rules, and visualization.

## Current architecture

```text
python/generate.py  ->  data/raw/
python/cluster.py   ->  data/processed/
api/               ->  REST API
web/               ->  React dashboard
```

## Technologies

- Python, Pandas, NumPy, Faker, and Scikit-learn;
- NestJS, TypeScript, class-validator, and Jest;
- React, TypeScript, Vite, and Recharts.

## Getting started

### Data pipeline

```bash
cd python
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python generate.py --n 1000 --seed 42 --reference-date 2026-09-30 --out ../data/raw
python cluster.py --input ../data/raw --out ../data/processed --seed 42
```

### API

```bash
cd api
npm ci
cp .env.example .env
npx prisma migrate deploy
npm run db:seed
npm run start:dev
```

The API is available at `http://localhost:3000/api`.
The OpenAPI documentation is available at `http://localhost:3000/api/docs`.

### Dashboard

```bash
cd web
npm ci
cp .env.example .env
npm run dev
```

The dashboard is available at `http://localhost:5173`.

## Testing

```bash
cd python && pytest
cd api && npm test
cd api && npm run test:e2e
cd api && npm run build
cd web && npm run typecheck
cd web && npm run build
```

## API endpoints

- `GET /api/health`
- `GET /api/clusters`
- `GET /api/students`
- `GET /api/summary`

Detailed API contracts are defined in the API DTOs, services, and tests.

## Database

Start PostgreSQL and load the processed data before starting the API:

```bash
docker compose up -d
cd api
npx prisma migrate deploy
npm run db:seed
```

The seed is idempotent for the same combination of seed, reference date, and `k`.

## License

Educational and portfolio project.

## Local database

The local environment uses PostgreSQL 16 through Docker Compose:

```bash
docker compose up -d
docker compose ps
```

The connection is configured through `DATABASE_URL`. To stop the containers:

```bash
docker compose down
```

To also remove the database's persisted data, use `docker compose down -v`.
