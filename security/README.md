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
| Trivy | `.trivyignore` |

## Exceptions actuellement acceptees

| Outil | Exception | Justification | Validee par |
|---|---|---|---|
| Gitleaks | `.env.example` | modele avec des valeurs `change-me`, le vrai `.env` est dans `.gitignore` | Elaa, Chourouk, Ahlem |
| Gitleaks | `src/test/` | secrets factices des tests automatises (base H2 en memoire), jamais utilises en production | Elaa, Chourouk, Ahlem |
| Gitleaks | `MotDePasseAdminSolide1` | ancien mot de passe d'exemple du README, retiré du fichier mais présent dans l'historique Git ; jamais utilisé en production | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47884` (9.8) Spring Framework 6.2 | RCE via XsltView : l'API REST ne rend aucune vue XSLT (aucune XsltView dans le code) | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47890` (9.8) Spring Framework 6.2 | corruption de flux SSE avec des vues : l'API ne produit aucun flux Server-Sent Events (aucun SseEmitter) | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-59313` (9.8) Spring Framework 6.2 | corruption de flux SSE dans le framework fonctionnel Spring MVC : aucun RouterFunction ni ServerResponse.sse() : l'API utilise uniquement des @RestController | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47891` (9.8) Spring Framework 6.2 | maxInMemorySize contourne dans Jaxb2Decoder (WebFlux) : pas de WebFlux ni de JAXB : l'API est Spring MVC + JSON (Jackson) | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47892` (9.8) Spring Framework 6.2 | contournement de predicat d'en-tete dans les endpoints fonctionnels WebFlux : pas de WebFlux dans le projet (spring-boot-starter-web uniquement) | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-59283` (9.1) Spring Framework 6.2 | contournement via la compilation d'expressions SpEL (SimpleEvaluationContext + compilateur SpEL) : le code n'evalue aucune expression SpEL et le compilateur SpEL n'est pas active (spring.expression.compiler.mode absent) | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47885` (7.5) Spring Framework 6.2 | maxPartSize ignore dans PartEventHttpMessageReader (WebFlux) : les uploads passent par Spring MVC (MultipartFile, Tomcat) avec une limite de 10 Mo, pas par WebFlux | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47886` (7.5) Spring Framework 6.2 | deni de service via l'exponentiation SpEL : l'application n'evalue aucune expression SpEL fournie par un utilisateur | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47888` (7.5) Spring Framework 6.2 | fuite memoire via une trame SETUP RSocket : RSocket n'est pas utilise | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47889` (7.5) Spring Framework 6.2 | attribut sameSite perdu dans JettyCoreServerHttpResponse : le serveur est Tomcat (Spring MVC), pas Jetty/WebFlux | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47893` (7.5) Spring Framework 6.2 | en-tetes de requete dans les erreurs de HandshakeWebsocketService (WebFlux) : pas de WebSocket ni de WebFlux dans le projet | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-59282` (7.5) Spring Framework 6.2 | deni de service par croissance de liste lors du data binding : les listes recues arrivent en JSON (@RequestBody, Jackson, records immuables), jamais via DataBinder ; aucune liste auto-remplissante | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-59270` (9.1) Spring Security 6.5 | serveur LDAP embarque UnboundID expose : pas de LDAP embarque (aucun UnboundIdContainer, aucun spring.ldap.embedded) | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-47841` (7.4) Spring Security 6.5 | contournement de la verification utilisateur WebAuthn : pas de WebAuthn/passkeys : authentification par email + mot de passe + JWT | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-41707` (7.4) Spring Security 6.5 | rejeu de preuve DPoP (DPoPProofJwtDecoderFactory) : pas de serveur de ressources OAuth2 ni de DPoP : JWT maison signe HS256 | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-116803` (10.0) DOMPurify (swagger-ui) | XSS via hook IN_PLACE : Swagger UI n'affiche que notre propre documentation OpenAPI, aucun contenu utilisateur ; desactivable en production (`SWAGGER_ENABLED=false`). Correctif DOMPurify 3.4.17 pas encore dans swagger-ui. Revue le 2026-12-31 | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-116804` (10.0) DOMPurify (swagger-ui) | contournement RETURN_DOM / IN_PLACE + moteur de templates : meme justification. Revue le 2026-12-31 | Elaa, Chourouk, Ahlem |
| OWASP | `CVE-2026-34479` log4j-api | **faux positif** : la faille touche log4j-core / log4j-1.2-api (XmlLayout), absents du projet (Spring Boot utilise Logback) | Elaa, Chourouk, Ahlem |

## Risque residuel et plan de remediation

Apres la mise a jour des dependances (Spring Boot 3.5.14, versions forcees, Spring Security 6.5.11, springdoc 2.9.1),
les CVE restantes concernent Spring Framework 6.2 et Spring Security 6.5. D'apres les avis officiels
(spring.io/security), leur correctif gratuit n'existe qu'en Spring Framework 7 / Spring Security 7, donc Spring Boot 4.

Chaque CVE a ete analysee : sa condition d'exploitation (avis spring.io) a ete comparee au code de Dolce Candela.
Aucune ne s'applique (fonctionnalites non utilisees : WebFlux, RSocket, Jetty, XSLT, SSE, SpEL, LDAP, WebAuthn, DPoP).
Les exceptions expirent le 2027-01-31 et visent uniquement les branches 6.2.x / 6.5.x.

Action corrective : migration vers Spring Boot 4 (Spring Framework 7, Spring Security 7).
Swagger UI : monter springdoc des qu'une version embarque DOMPurify >= 3.4.17.
Les CVE `CVE-2026-47884` et `CVE-2026-47890` sont aussi exclues de Trivy dans `.trivyignore`.

## Gestion des secrets

Aucun secret dans le depot. Les secrets sont stockes dans les **credentials Jenkins**
(`github-multibranch`, `sonarqube-token`, `nexus-credentials`, `nvd-api-key`, `dockerhub-ahlem`)
et dans un **Secret Kubernetes** (`dolce-secrets`) cree par le pipeline.
