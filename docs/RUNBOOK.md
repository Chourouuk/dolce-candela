# Runbook d'exploitation : Dolce Candela

Toutes les commandes visent l'espace de noms `dolce-candela`.

## 1. Vérifier l'état de l'application

```bash
kubectl -n dolce-candela get pods,svc,ingress
kubectl -n dolce-candela rollout status deployment/api
./scripts/smoke-test.sh http://<adresse-de-l-api>
```

Résultat attendu : 2 pods `api` et 1 pod `db-0` en `Running`, et « Smoke tests : tous OK ».

## 2. Diagnostiquer un incident

| Symptôme | Commande | Cause probable |
|---|---|---|
| Alerte ApiDown | `kubectl -n dolce-candela get pods` | pods arrêtés, réplicas à 0, image introuvable |
| Pod en `CrashLoopBackOff` | `kubectl -n dolce-candela logs deploy/api --previous` | Secret manquant, base injoignable, migration Flyway en échec |
| Pod jamais prêt | `kubectl -n dolce-candela describe pod <pod>` | sonde en échec, ressources insuffisantes |
| Pod en `ImagePullBackOff` | `kubectl -n dolce-candela describe pod <pod>` | tag absent du registre |
| Alerte ApiTauxErreurs5xx | tableau de bord Grafana, puis logs de l'API | erreur applicative, base saturée |
| Pipeline rouge | Stage View, puis Console Output de l'étape | voir le tableau des étapes dans le README |

## 3. Revenir à la version précédente

```bash
kubectl -n dolce-candela rollout history deployment/api
kubectl -n dolce-candela rollout undo deployment/api
kubectl -n dolce-candela rollout undo deployment/api --to-revision=<n>
kubectl -n dolce-candela rollout status deployment/api
```

La colonne `CHANGE-CAUSE` de l'historique indique le build et l'image de chaque révision.
Le pipeline fait ce retour arrière automatiquement si le rollout ou les smoke tests échouent.

## 4. Sauvegarder et restaurer la base

```bash
# Sauvegarde
kubectl -n dolce-candela exec db-0 -- pg_dump -U dolce dolce_candela > sauvegarde.sql
# Restauration
kubectl -n dolce-candela exec -i db-0 -- psql -U dolce dolce_candela < sauvegarde.sql
```

Les données vivent sur un volume persistant : elles survivent au redémarrage du pod `db-0`,
mais pas à la suppression du cluster. Faire une sauvegarde avant toute opération sur Minikube.

## 5. Changer un secret

1. Mettre à jour le credential dans Jenkins (`k8s-db-password`, `k8s-jwt-secret` ou `k8s-admin-password`).
2. Relancer le pipeline de `main` : l'étape 15 recrée le Secret `dolce-secrets`.
3. Redémarrer l'API pour qu'elle relise le Secret : `kubectl -n dolce-candela rollout restart deployment/api`.

Un secret qui a pu être exposé (message, capture, log) est considéré comme compromis :
il est révoqué à la source, pas seulement remplacé.

## 6. Limites connues

- Minikube mono-nœud sur un seul poste : pas de haute disponibilité.
- Exceptions OWASP datées : à réévaluer avant le 31 janvier 2027.
- Swagger UI activé : à désactiver en production (`SWAGGER_ENABLED=false`).
- Pas de scan de sécurité dynamique (DAST).
