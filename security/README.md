# Politique de securite du pipeline (DevSecOps)

Trois controles automatiques **bloquants** dans le Jenkinsfile :

| Stage | Outil | Bloque si | Rapport |
|---|---|---|---|
| 2 | Gitleaks | un secret est detecte dans l'historique Git | `gitleaks-report.json` (artefact du build) |
| 10 | OWASP Dependency-Check | une dependance a une vulnerabilite CVSS >= 7 | onglet "OWASP Dependency-Check" du build |
| 13 | Trivy | l'image Docker a une vulnerabilite HIGH ou CRITICAL | `trivy-report.txt` (artefact du build) |

## Procedure d'exception

Une vulnerabilite ou une detection ne peut etre acceptee que si :

1. c'est un faux positif ou un composant non expose ;
2. la justification est ecrite dans le fichier d'exception ;
3. les trois membres la valident (nom et date dans la note) ;
4. une date de revue est fixee (`until` pour Dependency-Check).

| Outil | Fichier d'exception |
|---|---|
| Gitleaks | `.gitleaks.toml` |
| OWASP Dependency-Check | `security/dependency-check-suppressions.xml` |
| Trivy | `.trivyignore` (a creer par Ahlem si besoin) |

## Exceptions actuellement acceptees

| Outil | Exception | Justification | Validee par |
|---|---|---|---|
| Gitleaks | `.env.example` | modele avec des valeurs `change-me`, le vrai `.env` est dans `.gitignore` | Elaa, Chourouk, Ahlem |
| Gitleaks | `src/test/` | secrets factices des tests automatises (base H2 en memoire), jamais utilises en production | Elaa, Chourouk, Ahlem |
| Gitleaks | `MotDePasseAdminSolide1` | ancien mot de passe d'exemple du README, retiré du fichier mais présent dans l'historique Git ; jamais utilisé en production | Elaa, Chourouk, Ahlem |
| OWASP + Trivy | `CVE-2026-47884` (spring-webmvc, CRITICAL) | RCE via `XsltView` : l'API REST n'utilise aucune vue XSLT. Correctif seulement en Spring 7 (version majeure). Revue le 2027-01-31 | Elaa, Chourouk, Ahlem |
| OWASP + Trivy | `CVE-2026-47890` (spring-webmvc, CRITICAL) | flux SSE avec des vues : l'API ne produit aucun flux Server-Sent Events (`SseEmitter`). Correctif seulement en Spring 7. Revue le 2027-01-31 | Elaa, Chourouk, Ahlem |

## Gestion des secrets

Aucun secret dans le depot. Les secrets sont stockes dans les **credentials Jenkins**
(`github-multibranch`, `sonarqube-token`, `nexus-credentials`, `nvd-api-key`, `dockerhub-ahlem`)
et dans un **Secret Kubernetes** (`dolce-secrets`) cree par le pipeline.
