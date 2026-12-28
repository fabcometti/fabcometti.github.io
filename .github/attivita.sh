#!/usr/bin/env bash
# Scrive attivita.json: per ogni programma, i giorni con almeno una commit (solo le date, nient'altro).
# Serve gh con accesso in lettura ai repository privati. Un programma nuovo si aggiunge qui e in attivita.js.
set -euo pipefail
programmi=(VulzBudget VulzJournal VulzArchive)

sito=$(cd "$(dirname "$0")/.." && pwd)
lavoro=$(mktemp -d)
trap 'rm -rf "$lavoro"' EXIT
cd "$lavoro"

righe=()
for programma in "${programmi[@]}"; do
  gh repo clone "fabcometti/$programma" "$programma" -- --quiet --bare --filter=tree:0
  giorni=$(git -C "$programma" log --all --format='"%ad"' --date=short | sort -u | paste -sd,)
  righe+=("  \"$programma\": [$giorni]")
done
printf '{\n%s\n}\n' "$(printf '%s\n' "${righe[@]}" | sed '$!s/$/,/')" > "$sito/attivita.json"
