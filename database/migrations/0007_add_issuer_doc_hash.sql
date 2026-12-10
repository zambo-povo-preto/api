/**
  * Migration: 0007_add_issuer_doc_hash.sql
  * issuer_doc passa a ser gravado cifrado (AES-GCM). issuer_doc_hash guarda o
  * HMAC-SHA256 do documento (apenas dígitos) para permitir busca exata.
  ***/
ALTER TABLE document_attachments ADD COLUMN issuer_doc_hash TEXT;
CREATE INDEX IF NOT EXISTS idx_document_attachments_issuer_doc_hash ON document_attachments(issuer_doc_hash);
DROP INDEX IF EXISTS idx_document_attachments_issuer_doc;
