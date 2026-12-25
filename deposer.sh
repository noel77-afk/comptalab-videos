#!/usr/bin/env bash
# Dépose une vidéo et son texte de publication sur la branche « videos ».
# Usage : bash deposer.sh ComptaLab_AAAA-MM-JJ_TikTok_Theme.mp4 texte.txt
# La branche ne garde que les 10 derniers jours, sans historique, pour rester légère.
set -euo pipefail
V=$(realpath "$1"); T=$(realpath "$2"); N=$(basename "$V" .mp4)
[[ "$N" =~ ^ComptaLab_[0-9]{4}-[0-9]{2}-[0-9]{2}_(TikTok|Facebook)_[A-Za-z0-9-]+$ ]] || { echo "Nom de fichier incorrect : $N"; exit 1; }
[ -s "$V" ] && [ -s "$T" ] || { echo "Vidéo ou texte vide"; exit 1; }
U=https://github.com/noel77-afk/comptalab-videos; D=$(mktemp -d)
E=$(git ls-remote --heads "$U" videos)
if [ -n "$E" ]; then git clone -q --depth 1 -b videos "$U" "$D/r"; else git init -q "$D/r"; git -C "$D/r" remote add origin "$U"; fi
cd "$D/r"; cp "$V" "$N.mp4"; cp "$T" "$N.txt"
L=$(date -d '10 days ago' +%F)
for f in ComptaLab_*; do d=$(echo "$f" | cut -d_ -f2); [[ "$d" < "$L" ]] && rm -f "$f"; done
git checkout -q --orphan depot; git add -A
git -c user.name=ComptaLab -c user.email=noel77-afk@users.noreply.github.com commit -q -m "Vidéos à publier"
git push -q --force origin depot:videos
echo "DEPOT OK https://raw.githubusercontent.com/noel77-afk/comptalab-videos/videos/$N.mp4"
