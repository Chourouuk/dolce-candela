// =====================================================================
//  Dolce Candela - Pipeline CI/CD DevSecOps (Jenkins Multibranch)
//
//  Comportement selon la branche :
//    feature/*, PR       -> stages 1 a 7   (controle rapide : secrets, build, tests, couverture)
//    develop             -> stages 1 a 14  (+ SonarQube, Quality Gate, OWASP, Nexus snapshots, image, Trivy, Docker Hub)
//    main ou tag Git     -> stages 1 a 15  (+ Nexus releases, images Docker, Trivy, Docker Hub, Kubernetes)
//
//  Toute etape bloquante en echec arrete le pipeline : les etapes suivantes ne s'executent pas.
//  Responsables : stages 1-4 et 8-11 Elaa | stages 5-7 Chourouk | stages 12-15 Ahlem
// =====================================================================

// Fonctionne avec un agent Jenkins Linux (sh) ou Windows (bat)
def mvn(String args) {
    if (isUnix()) {
        sh "chmod +x mvnw && ./mvnw -B -ntp ${args}"
    } else {
        bat "mvnw.cmd -B -ntp ${args}"
    }
}

pipeline {
    agent any

    options {
        buildDiscarder(logRotator(numToKeepStr: '15'))
        // 60 min : le tout premier scan OWASP telecharge la base NVD (long), les suivants sont rapides
        timeout(time: 60, unit: 'MINUTES')
        disableConcurrentBuilds()
    }

    environment {
        // Nexus tourne dans Docker sur la VM : port 8082 (les consignes supposent 8081, a annoncer au jury)
        NEXUS_URL       = 'http://localhost:8082'
        NEXUS_RELEASES  = 'dolce-maven-releases'
        NEXUS_SNAPSHOTS = 'dolce-maven-snapshots'

        // Image Docker publiee sur le compte d'Ahlem (stages 12 a 15)
        DOCKER_IMAGE    = 'saklyahlem/dolce-candela-backend'
    }

    stages {

        // ---------- 1. Checkout (Elaa) ----------
        stage('1. Checkout') {
            steps {
                checkout scm
                script {
                    env.SHORT_COMMIT = env.GIT_COMMIT ? env.GIT_COMMIT.take(7) : 'local'
                }
            }
        }

        // ---------- 2. Secret scan (Elaa) : bloquant si un secret est detecte ----------
        stage('2. Secret scan (Gitleaks)') {
            steps {
                // Analyse tout l'historique Git de la branche. --redact : le secret n'apparait jamais dans les logs.
                // Les exceptions justifiees sont dans .gitleaks.toml (voir security/README.md).
                sh '''
                    gitleaks git --config .gitleaks.toml --redact --no-banner \
                        --report-format json --report-path gitleaks-report.json \
                        --exit-code 1 .
                '''
            }
            post {
                always {
                    archiveArtifacts artifacts: 'gitleaks-report.json', allowEmptyArchive: true
                }
            }
        }

        // ---------- 3. Version identifiable (Elaa) : 1.0.<build> ----------
        stage('3. Version') {
            steps {
                script {
                    def isRelease = (env.BRANCH_NAME == 'main' || env.TAG_NAME)
                    // main / tag -> version finale (Nexus releases) ; autres branches -> SNAPSHOT (Nexus snapshots)
                    env.APP_VERSION = isRelease ? "1.0.${env.BUILD_NUMBER}" : "1.0.${env.BUILD_NUMBER}-SNAPSHOT"
                    // Tag d'image Docker : main-12, develop-7... (le "/" des branches feature/* est remplace)
                    env.IMAGE_TAG   = "${env.BRANCH_NAME.replaceAll('[^A-Za-z0-9_.-]', '-')}-${env.BUILD_NUMBER}"
                    currentBuild.displayName = "#${env.BUILD_NUMBER} - ${env.BRANCH_NAME} - ${env.APP_VERSION} - ${env.SHORT_COMMIT}"
                }
                mvn "org.codehaus.mojo:versions-maven-plugin:2.18.0:set -DnewVersion=${env.APP_VERSION} -DgenerateBackupPoms=false"
                echo "Version de l'application : ${env.APP_VERSION} (commit ${env.SHORT_COMMIT})"
            }
        }

        // ---------- 4. Build (Elaa) ----------
        stage('4. Build') {
            steps {
                mvn 'clean compile'
            }
        }

        // ---------- 5. Tests unitaires (Chourouk) ----------
        stage('5. Tests unitaires') {
            steps {
                mvn 'test'
            }
            post {
                always {
                    junit testResults: 'target/surefire-reports/TEST-*.xml', allowEmptyResults: false
                }
            }
        }

        // ---------- 6. Tests d'integration (Chourouk) ----------
        stage("6. Tests d'integration") {
            steps {
                // -DskipUTs=true : les tests unitaires ont deja tourne au stage precedent
                mvn 'verify -DskipUTs=true'
            }
            post {
                always {
                    junit testResults: 'target/failsafe-reports/TEST-*.xml', allowEmptyResults: false
                }
            }
        }

        // ---------- 7. Couverture (Chourouk) : le seuil est controle par le Quality Gate ----------
        stage('7. Couverture (JaCoCo)') {
            steps {
                jacoco execPattern: 'target/jacoco.exec',
                       classPattern: 'target/classes',
                       sourcePattern: 'src/main/java'
                archiveArtifacts artifacts: 'target/dolce-candela-backend-*.jar', fingerprint: true
                // Le jar teste est transmis a l'agent de deploiement (stage 15)
                stash name: 'app-jar', includes: 'target/dolce-candela-backend-*.jar'
                archiveArtifacts artifacts: 'target/site/jacoco/**', allowEmptyArchive: true
            }
        }

        // ---------- 8. Analyse SonarQube (Elaa) ----------
        stage('8. Analyse SonarQube') {
            when { anyOf { branch 'develop'; branch 'main'; buildingTag() } }
            steps {
                // "sonarqube" = nom du serveur dans Administrer Jenkins -> System (token : sonarqube-token)
                withSonarQubeEnv('sonarqube') {
                    mvn "org.sonarsource.scanner.maven:sonar-maven-plugin:sonar -Dsonar.projectKey=dolce-candela -Dsonar.projectVersion=${env.APP_VERSION}"
                }
            }
        }

        // ---------- 9. Quality Gate (Elaa) : bloquant si "Dolce Gate" echoue ----------
        stage('9. Quality Gate') {
            when { anyOf { branch 'develop'; branch 'main'; buildingTag() } }
            steps {
                // SonarQube previent Jenkins par son webhook (http://<IP de la VM>:8081/sonarqube-webhook/)
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        // ---------- 10. Scan des dependances (Elaa) : bloquant si CVSS >= 7 ----------
        stage('10. Scan des dependances (OWASP)') {
            when { anyOf { branch 'develop'; branch 'main'; buildingTag() } }
            steps {
                withCredentials([string(credentialsId: 'nvd-api-key', variable: 'NVD_API_KEY')]) {
                    // Exceptions justifiees : security/dependency-check-suppressions.xml (validees par l'equipe)
                    // OSS Index et l'analyseur .NET sont desactives (compte Sonatype / .NET absents de la VM)
                    sh '''
                        chmod +x mvnw
                        ./mvnw -B -ntp org.owasp:dependency-check-maven:check \
                            -DnvdApiKey="$NVD_API_KEY" \
                            -DfailBuildOnCVSS=7 \
                            -Dformats=HTML,XML \
                            -DsuppressionFile=security/dependency-check-suppressions.xml \
                            -DossindexAnalyzerEnabled=false \
                            -DassemblyAnalyzerEnabled=false
                    '''
                }
            }
            post {
                always {
                    dependencyCheckPublisher pattern: 'target/dependency-check-report.xml'
                    // On publie uniquement le rapport HTML (pas tout target/ : .jar, classes...)
                    sh 'mkdir -p owasp-report && cp target/dependency-check-report.html owasp-report/ 2>/dev/null || true'
                    publishHTML(target: [
                        reportDir: 'owasp-report',
                        reportFiles: 'dependency-check-report.html',
                        reportName: 'OWASP Dependency-Check',
                        keepAll: true,
                        alwaysLinkToLastBuild: true,
                        allowMissing: true
                    ])
                }
            }
        }

        // ---------- 11. Package et publication Nexus (Elaa) ----------
        stage('11. Publication Nexus') {
            when { anyOf { branch 'develop'; branch 'main'; buildingTag() } }
            steps {
                // settings.xml temporaire : il ne contient AUCUN mot de passe, seulement des references
                // aux variables d'environnement injectees par withCredentials (Maven lit ${env.X}).
                writeFile file: 'ci-settings.xml', text: '''<settings>
  <servers>
    <server><id>nexus-releases</id><username>${env.NEXUS_USER}</username><password>${env.NEXUS_PASS}</password></server>
    <server><id>nexus-snapshots</id><username>${env.NEXUS_USER}</username><password>${env.NEXUS_PASS}</password></server>
  </servers>
</settings>'''
                withCredentials([usernamePassword(credentialsId: 'nexus-credentials',
                                                  usernameVariable: 'NEXUS_USER',
                                                  passwordVariable: 'NEXUS_PASS')]) {
                    // SNAPSHOT (develop) -> dolce-maven-snapshots ; version finale (main / tag) -> dolce-maven-releases
                    mvn "deploy -s ci-settings.xml -DskipUTs=true -DskipITs=true " +
                        "-DaltReleaseDeploymentRepository=nexus-releases::${env.NEXUS_URL}/repository/${env.NEXUS_RELEASES}/ " +
                        "-DaltSnapshotDeploymentRepository=nexus-snapshots::${env.NEXUS_URL}/repository/${env.NEXUS_SNAPSHOTS}/"
                }
            }
            post {
                always {
                    sh 'rm -f ci-settings.xml'
                }
            }
        }

        // =================================================================
        //  Stages 12 a 15 : AHLEM (image Docker, scan Trivy, Docker Hub, Kubernetes)
        //  Executes sur develop (pour tester), main et les tags.
        //  Le tag "latest" n'est pousse que depuis main.
        // =================================================================

        // ---------- 12. Build de l'image Docker (Ahlem) ----------
        stage('12. Build image Docker') {
            when { anyOf { branch 'develop'; branch 'main'; buildingTag() } }
            steps {
                // Dockerfile.ci : image d'execution seule, a partir du .jar deja construit et teste
                // par Jenkins (stages 4 a 6). Contexte = target/ -> build en ~30 s au lieu de ~10 min.
                // Le Dockerfile multi-etapes reste utilise pour docker compose (build depuis les sources).
                sh 'ls -l target/dolce-candela-backend-*.jar'
                sh 'docker build -f Dockerfile.ci -t "$DOCKER_IMAGE:$IMAGE_TAG" target/'
            }
        }

        // ---------- 13. Scan de l'image (Ahlem) : bloquant si HIGH ou CRITICAL ----------
        stage('13. Scan image (Trivy)') {
            when { anyOf { branch 'develop'; branch 'main'; buildingTag() } }
            steps {
                // Exceptions justifiees : .trivyignore (voir security/README.md)
                sh '''
                    trivy image --exit-code 1 --severity HIGH,CRITICAL --scanners vuln --pkg-types os \\
                        --ignorefile .trivyignore \\
                        --format table -o trivy-report.txt \\
                        "$DOCKER_IMAGE:$IMAGE_TAG"
                '''
            }
            post {
                always {
                    sh 'cat trivy-report.txt || true'
                    archiveArtifacts artifacts: 'trivy-report.txt', allowEmptyArchive: true
                }
            }
        }

        // ---------- 14. Publication sur Docker Hub (Ahlem) ----------
        stage('14. Publication Docker Hub') {
            when { anyOf { branch 'develop'; branch 'main'; buildingTag() } }
            steps {
                // Token Docker Hub (Read & Write, 30 jours) stocke dans les credentials Jenkins, jamais dans Git
                withCredentials([usernamePassword(credentialsId: 'dockerhub-ahlem',
                                                  usernameVariable: 'DH_USER',
                                                  passwordVariable: 'DH_TOKEN')]) {
                    sh '''
                        echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin
                        docker push "$DOCKER_IMAGE:$IMAGE_TAG"
                        if [ "$BRANCH_NAME" = "main" ]; then
                            docker tag "$DOCKER_IMAGE:$IMAGE_TAG" "$DOCKER_IMAGE:latest"
                            docker push "$DOCKER_IMAGE:latest"
                        fi
                    '''
                }
            }
            post {
                always {
                    sh 'docker logout || true'
                }
            }
        }

        // ---------- 15. Deploiement Kubernetes (Ahlem) : main ou tag uniquement ----------
        stage('15. Deploiement Kubernetes') {
            // beforeAgent : la condition est evaluee AVANT de reserver l'agent k8s-ahlem,
            // sinon les builds develop / PR attendraient le Mac meme quand ce stage est saute.
            when { beforeAgent true; anyOf { branch 'main'; buildingTag() } }
            // Execute sur l'agent Jenkins de la machine qui heberge Minikube (connecte au controleur en WebSocket) :
            // kubectl y utilise directement le kubeconfig local de Minikube, aucun kubeconfig dans Jenkins.
            agent { label 'k8s-ahlem' }
            steps {
                // Credentials Jenkins (jamais dans Git) : k8s-db-password, k8s-jwt-secret, k8s-admin-password
                unstash 'app-jar'
                // L'image publiee sur Docker Hub est linux/amd64 (construite sur la VM) alors que Minikube tourne
                // sur un Mac Apple Silicon (arm64). On reconstruit ici, a partir du MEME jar teste (stage 7),
                // l'image pour l'architecture locale, avec le meme nom et le meme tag, puis on la charge dans Minikube.
                sh '''
                    set -e
                    docker build -f Dockerfile.ci -t "$DOCKER_IMAGE:$IMAGE_TAG" target/
                    minikube image load "$DOCKER_IMAGE:$IMAGE_TAG"
                '''
                withCredentials([string(credentialsId: 'k8s-db-password',    variable: 'DB_PASSWORD'),
                                 string(credentialsId: 'k8s-jwt-secret',     variable: 'JWT_SECRET'),
                                 string(credentialsId: 'k8s-admin-password', variable: 'ADMIN_PASSWORD')]) {
                    sh '''
                        set -e
                        NS=dolce-candela
                        kubectl apply -f k8s/00-namespace.yaml

                        # Secret cree par le pipeline (idempotent : cree ou mis a jour)
                        kubectl -n $NS create secret generic dolce-secrets \
                            --from-literal=DB_PASSWORD="$DB_PASSWORD" \
                            --from-literal=JWT_SECRET="$JWT_SECRET" \
                            --from-literal=ADMIN_PASSWORD="$ADMIN_PASSWORD" \
                            --dry-run=client -o yaml | kubectl apply -f -

                        kubectl apply -f k8s/01-configmap.yaml -f k8s/02-postgres.yaml -f k8s/04-ingress.yaml
                        # La base doit etre prete avant l'API (sinon CrashLoopBackOff au premier deploiement)
                        kubectl -n $NS rollout status statefulset/db --timeout=180s

                        # Manifest de l'API applique avec l'image de ce build (un seul rolling update)
                        sed "s#image: dolce-candela-backend:1#image: $DOCKER_IMAGE:$IMAGE_TAG#" k8s/03-api.yaml \
                            | kubectl apply -f -
                        kubectl -n $NS annotate deployment/api \
                            kubernetes.io/change-cause="Jenkins #$BUILD_NUMBER - $DOCKER_IMAGE:$IMAGE_TAG" --overwrite

                        # Rolling update surveille ; en cas d'echec, retour automatique a la version precedente
                        if ! kubectl -n $NS rollout status deployment/api --timeout=240s; then
                            echo "Rollout en echec : retour arriere automatique"
                            kubectl -n $NS rollout undo deployment/api
                            kubectl -n $NS rollout status deployment/api --timeout=240s || true
                            exit 1
                        fi

                        # Smoke tests a travers le Service ; en cas d'echec -> retour arriere + pipeline rouge
                        kubectl -n $NS port-forward svc/api 18080:8080 > port-forward.log 2>&1 &
                        PF_PID=$!
                        sleep 5
                        # Pas de "| tee" : sous /bin/sh, le code de sortie serait celui de tee (toujours 0)
                        SMOKE_OK=1
                        bash scripts/smoke-test.sh http://localhost:18080 > smoke-report.txt 2>&1 || SMOKE_OK=0
                        kill $PF_PID || true
                        cat smoke-report.txt
                        if [ "$SMOKE_OK" -ne 1 ]; then
                            echo "Smoke tests en echec : retour arriere automatique"
                            kubectl -n $NS rollout undo deployment/api
                            kubectl -n $NS rollout status deployment/api --timeout=240s || true
                            exit 1
                        fi

                        kubectl -n $NS get pods,svc,ingress -o wide | tee k8s-status.txt
                        kubectl -n $NS rollout history deployment/api
                    '''
                }
            }
            post {
                always {
                    archiveArtifacts artifacts: 'smoke-report.txt, k8s-status.txt', allowEmptyArchive: true
                }
            }
        }
    }

    post {
        success {
            echo "Pipeline reussi : ${env.APP_VERSION} (${env.BRANCH_NAME})"
        }
        failure {
            echo 'Pipeline en echec : voir le stage en rouge et ses rapports (Gitleaks, tests, Sonar, OWASP).'
        }
    }
}
