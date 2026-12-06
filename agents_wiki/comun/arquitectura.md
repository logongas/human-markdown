---
description: Qué partes tiene el proyecto, con qué tecnología está hecha cada una y cómo se relacionan con herdr
---

# Arquitectura

```
Front (Angular) ──HTTP──▶ Back (NestJS) ──herdr agent prompt <panel> "<texto>"──▶ Agente (Claude Code en herdr)
```

| Parte | Tecnología | Qué hace |
|-------|------------|----------|
| Front | Angular 22 | La app que usa la persona en el navegador: enseña la especificación, guarda lo revisado y manda las peticiones de cambio |
| Back  | Node.js con NestJS 12 | Envía prompts al agente a través de herdr y obtiene el JSON con la información que enseña el front |

El navegador no puede ejecutar órdenes, por eso el back hace de puente entre el front y herdr.

Lo técnico de cada parte va en su carpeta de la wiki: `front/` y `back/`. El front está en
[front/arquitectura.md](../front/arquitectura.md).
