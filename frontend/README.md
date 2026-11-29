# Dolce Candela - Front (React + Vite + TypeScript + Tailwind)

Front de la boutique Dolce Candela. Design issu du prototype Lovable, intégré au dépôt de l'équipe.

## Lancer en local

```bash
cd frontend
npm ci          # installe les dépendances exactes du package-lock.json
npm run dev     # http://localhost:5173
```

Les appels `/api/...` sont redirigés vers le backend (par défaut `http://localhost:8081`).
Pour un autre port (ex. VM : 8083) : `set VITE_API_PROXY_TARGET=http://localhost:8083` (Windows) avant `npm run dev`.

## Commandes utiles

| Commande | Rôle |
|---|---|
| `npm run build` | Build de production dans `dist/` |
| `npm run lint` | Vérification ESLint |
| `npm audit --audit-level=high` | Vulnérabilités des dépendances (contrôle DevSecOps) |

## État

- [x] Design et pages : accueil, collections, personnaliser, connexion, mon compte, contact
- [ ] Connexion à l'API (auth JWT, catalogue, commandes) : en cours. Aujourd'hui les données sont encore
      stockées dans le `localStorage` du navigateur, **y compris les mots de passe en clair** : à remplacer
      par l'API (`/api/auth`), qui hache les mots de passe en BCrypt.
