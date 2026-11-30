# Preuves CI, qualité et sécurité (L3)

Captures horodatées de la chaîne Jenkins (étapes 1 à 15), SonarQube, OWASP Dependency-Check et Nexus.
Responsable : Elaa Bayoudh. Le nom de chaque fichier commence par la date de la capture.
Jenkins : `http://192.168.146.133:8081/job/dolce-candela/` · SonarQube : projet `dolce-candela` · Nexus : `dolce-maven-snapshots` / `dolce-maven-releases`.

## Pipeline complet (develop #16, 29/11/2026, version 1.0.16-SNAPSHOT, commit 6afbc11)

| Fichier | Ce qu'il prouve | Exigence |
| --- | --- | --- |
| 2026-11-29_01_jenkins-multibranch-branches.png | Job Multibranch : un pipeline par branche et par PR | E02 |
| 2026-11-29_02_develop-16_stage-view-1-14-vert.png | Build #16 vert sur les étapes 1 à 14 ; #14 et #15 arrêtés | E02 |
| 2026-11-29_03_jenkins-tendances-tests-couverture-owasp.png | Tendances : tests, couverture, vulnérabilités au fil des builds | E04, E11 |
| 2026-11-29_04_etape2-gitleaks-no-leaks.png | Étape 2 : Gitleaks, 130 commits, aucune fuite | E11 |
| 2026-11-29_05_etape3-version-1.0.16-SNAPSHOT.png | Étape 3 : version identifiable 1.0.<build> | E03 |
| 2026-11-29_06_etapes5-6-29-tests-verts.png | Étapes 5 et 6 : 29 tests verts (14 unitaires, 15 intégration) | E04, E05 |
| 2026-11-29_07_etape7-couverture-jacoco.png | Étape 7 : couverture JaCoCo | E04 |
| 2026-11-29_14_etapes12-13-image-docker-trivy.png | Étapes 12 et 13 : image Docker et scan Trivy | E08, E11 |
| 2026-11-29_15_etape13-trivy-0-vulnerabilite.png | Étape 13 : Trivy, 0 vulnérabilité HIGH/CRITICAL | E11 |
| 2026-11-29_16_etape14-docker-hub-pipeline-reussi.png | Étape 14 : push Docker Hub, pipeline réussi | E08 |
| 2026-11-29_17_jenkins-credentials-masques.png | Secrets uniquement dans les credentials Jenkins | E11 |

## Dépendances : OWASP Dependency-Check (étape 10, bloquant si CVSS ≥ 7)

| Fichier | Ce qu'il prouve |
| --- | --- |
| 2026-11-29_08_etape10-owasp-AVANT-build7-bloque.png | AVANT : build #7 bloqué, 25 critiques et 45 hautes |
| 2026-11-29_09_etape10-owasp-APRES-build16-aucune-cve-bloquante.png | APRÈS : build #16, aucune vulnérabilité bloquante |
| 2026-11-29_10_etape10-owasp-rapport-html.png | Rapport HTML : 109 dépendances, 20 correspondances couvertes par une exception |

Exceptions justifiées et datées : `security/dependency-check-suppressions.xml` (19 règles) et `security/README.md`.

## Artéfact : Nexus (étape 11)

| Fichier | Ce qu'il prouve |
| --- | --- |
| 2026-11-29_11_etape11-nexus-deploy-mot-de-passe-masque.png | `mvn deploy` avec `settings.xml` temporaire, mot de passe masqué |
| 2026-11-29_12_etape11-nexus-snapshots-build-success.png | Publication dans `dolce-maven-snapshots`, `ci-settings.xml` supprimé |
| 2026-11-30_13_nexus-dolce-maven-snapshots-1.0.16.png | Artéfact 1.0.16-SNAPSHOT (64,6 Mo) dans Nexus | 

## Qualité : SonarQube et Quality Gate « Dolce Gate » (étapes 8 et 9)

| Fichier | Ce qu'il prouve |
| --- | --- |
| 2026-11-29_18_sonarqube-quality-gate-passed.png | Quality Gate passée sur le nouveau code |
| 2026-11-29_19_sonarqube-overall-couverture-65pct.png | Ensemble du code : couverture 65,3 % |
| 2026-11-30_20_sonarqube-dolce-gate-conditions.png | Les 6 conditions de la Dolce Gate |
| 2026-11-30_28_sonarqube-S6437-faux-positif-justifie.png | Vulnérabilité S6437 analysée : faux positif justifié |

## Échecs contrôlés : la chaîne sait dire non

| Fichier | Ce qu'il prouve |
| --- | --- |
| 2026-11-30_21_feature-demo-echec-rouge-tests.png | `feature/demo-echec` : test volontairement faux, arrêt aux tests |
| 2026-11-30_22_feature-demo-echec-test-en-echec.png | Détail : `standardOrderHasNoDeposit` en échec (1 sur 14) |
| 2026-11-30_23_develop-17-ROUGE-etape9-quality-gate.png | Develop #17 rouge à l'étape 9 (couverture globale ≥ 80 % exigée) |
| 2026-11-30_24_develop-17-quality-gate-ERROR-etapes-sautees.jpg | Console : `Quality gate is 'ERROR'`, étapes 10 à 15 sautées |
| 2026-11-30_25_sonarqube-quality-gate-FAILED.jpg | SonarQube : gate Failed, 65,3 % < 80 % |
| 2026-11-30_26_sonarqube-historique-1.0.17-failed.jpg | Historique SonarQube : 1.0.17-SNAPSHOT en échec |
| 2026-11-30_27_develop-19-VERT-retour-apres-echec.jpg | Règle retirée : develop #19 de nouveau vert |
| 2026-11-30_29_main-1-etape15-rollback-automatique.jpg | Main #1 : rollout en échec → `rollout undo` automatique, ancienne version conservée (E12) |
