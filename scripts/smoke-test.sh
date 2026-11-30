#!/usr/bin/env bash
# =====================================================================
#  Smoke tests de l'API déployée (stage 15 et démo).
#  Usage : scripts/smoke-test.sh [URL]   (défaut : http://localhost:18080)
#  Code de sortie 1 dès qu'un test échoue.
# =====================================================================
set -u
BASE="${1:-http://localhost:18080}"
FAIL=0

check() {   # check <nom> <code HTTP attendu> <méthode> <chemin> [corps JSON]
  local name="$1" expected="$2" method="$3" path="$4" body="${5:-}"
  local code
  if [ -n "$body" ]; then
    code=$(curl -s -o /dev/null -w '%{http_code}' -X "$method" -H 'Content-Type: application/json' -d "$body" "$BASE$path")
  else
    code=$(curl -s -o /dev/null -w '%{http_code}' -X "$method" "$BASE$path")
  fi
  if [ "$code" = "$expected" ]; then
    echo "  OK    $name ($method $path -> $code)"
  else
    echo "  ECHEC $name ($method $path -> $code, attendu $expected)"
    FAIL=1
  fi
}

echo "Smoke tests sur $BASE"
check "Santé de l'application"   200 GET  /actuator/health
check "Catalogue des produits"   200 GET  /api/products
check "Liste des catégories"     200 GET  /api/categories
check "Zone admin protégée"      401 GET  /api/admin/orders
# Email different a chaque lancement : l'anti brute-force bloque un email apres 5 echecs (429 au lieu de 401)
SMOKE_EMAIL="smoke-$(date +%s)-$RANDOM@test.tn"
check "Connexion refusée si faux mot de passe" 401 POST /api/auth/login "{\"email\":\"$SMOKE_EMAIL\",\"password\":\"faux-mot-de-passe\"}"

if curl -s "$BASE/actuator/health" | grep -q '"UP"'; then
  echo "  OK    Statut UP"
else
  echo "  ECHEC Statut différent de UP"; FAIL=1
fi

[ "$FAIL" -eq 0 ] && echo "Smoke tests : tous OK" || echo "Smoke tests : ECHEC"
exit "$FAIL"
