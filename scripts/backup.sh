#!/usr/bin/env bash
# نسخة احتياطية من قاعدة البيانات والصور. شغّليه يومياً عبر cron.
set -euo pipefail
cd "$(dirname "$0")/.."
source .env 2>/dev/null || true
DB="prisma/${DATABASE_URL#file:./}"
OUT="${BACKUP_DIR:-./backups}/$(date +%Y-%m-%d_%H%M)"
mkdir -p "$OUT"
sqlite3 "$DB" ".backup '$OUT/rowh.db'" 2>/dev/null || cp "$DB" "$OUT/rowh.db"
tar -czf "$OUT/uploads.tgz" -C "$(dirname "${UPLOAD_DIR:-./uploads}")" "$(basename "${UPLOAD_DIR:-./uploads}")" 2>/dev/null || true
find "$(dirname "$OUT")" -maxdepth 1 -type d -mtime +30 -exec rm -rf {} + 2>/dev/null || true
echo "Backup saved to $OUT"
