---
description: Rama principal de desarrollo, issues, ramas, worktrees y formato de los commits
---

# Git

La configuración está en `/agents.config.json`:

- `repositorio`: `github`. Los issues se gestionan con la CLI `gh`.
- `ramaPrincipalDesarrollo`: `develop`. Es la rama sobre la que se trabaja y de la que salen las
  ramas de los issues.

## Formas de trabajar

- **Directamente en `develop`**, en la carpeta principal: cada grupo de cambios (una
  funcionalidad o un arreglo) es un commit con su propio issue, que se cierra al subirlo.
- **Con un issue, su rama y su worktree**: la rama se llama `issue_<nnn>_<titulo_acortado>`, sale
  de `develop` y se trabaja en el worktree `../human-markdown-wt-issue_<nnn>_<titulo_acortado>`.
  En esa rama los commits no llevan tipo ni issue. Al terminar, sus commits se juntan (squash) en
  un solo commit en `develop`, se cierra el issue y se borran el worktree y la rama.

## Formato de los commits en `develop`

```
<tipo>(#<nnn>):<título del issue>
```

- `<nnn>`: número del issue.
- `<tipo>`: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci` o `chore`.
