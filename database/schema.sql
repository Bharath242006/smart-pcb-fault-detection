-- Smart PCB Fault Detection System - Supabase PostgreSQL Schema
-- Run this in Supabase SQL Editor for production deployment

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'inspector' CHECK (role IN ('admin', 'inspector')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pcb_images (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    image_url VARCHAR(512) NOT NULL,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inspections (
    id SERIAL PRIMARY KEY,
    pcb_id INTEGER NOT NULL REFERENCES pcb_images(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    inspection_date TIMESTAMPTZ DEFAULT NOW(),
    status VARCHAR(30) DEFAULT 'pending',
    detection_time_ms FLOAT,
    accuracy_score FLOAT,
    annotated_image_url VARCHAR(512),
    agent_summary TEXT
);

CREATE TABLE IF NOT EXISTS defects (
    id SERIAL PRIMARY KEY,
    inspection_id INTEGER NOT NULL REFERENCES inspections(id) ON DELETE CASCADE,
    defect_type VARCHAR(80) NOT NULL,
    confidence FLOAT NOT NULL,
    severity VARCHAR(20) NOT NULL,
    x1 FLOAT NOT NULL,
    y1 FLOAT NOT NULL,
    x2 FLOAT NOT NULL,
    y2 FLOAT NOT NULL,
    root_cause TEXT,
    repair_suggestion TEXT
);

CREATE TABLE IF NOT EXISTS reports (
    id SERIAL PRIMARY KEY,
    inspection_id INTEGER NOT NULL REFERENCES inspections(id) ON DELETE CASCADE,
    report_url VARCHAR(512) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_logs (
    id SERIAL PRIMARY KEY,
    inspection_id INTEGER REFERENCES inspections(id) ON DELETE CASCADE,
    agent_name VARCHAR(80) NOT NULL,
    action TEXT NOT NULL,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_inspections_date ON inspections(inspection_date);
CREATE INDEX idx_defects_type ON defects(defect_type);
CREATE INDEX idx_defects_severity ON defects(severity);
CREATE INDEX idx_agent_logs_inspection ON agent_logs(inspection_id);
