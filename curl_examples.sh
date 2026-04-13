#!/usr/bin/env bash
# Sample API calls for sheet-db-service
# Run: bash curl_examples.sh

BASE="http://localhost:3000"
KEY="changeme"
SHEET="products"

echo "── INSERT ──────────────────────────────────────"
curl -s -X POST "$BASE/$SHEET" \
  -H "x-api-key: $KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Widget","price":9.99,"stock":100}' | jq .

echo ""
echo "── LIST ────────────────────────────────────────"
curl -s "$BASE/$SHEET" -H "x-api-key: $KEY" | jq .

echo ""
echo "── GET BY ID (replace <id>) ────────────────────"
# ID="<paste-id-from-insert-response>"
# curl -s "$BASE/$SHEET/$ID" -H "x-api-key: $KEY" | jq .

echo ""
echo "── UPDATE (replace <id>) ───────────────────────"
# curl -s -X PUT "$BASE/$SHEET/$ID" \
#   -H "x-api-key: $KEY" \
#   -H "Content-Type: application/json" \
#   -d '{"price":12.50}' | jq .

echo ""
echo "── DELETE (replace <id>) ───────────────────────"
# curl -s -X DELETE "$BASE/$SHEET/$ID" -H "x-api-key: $KEY" | jq .
