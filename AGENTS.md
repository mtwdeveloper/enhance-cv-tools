# Instrucciones del proyecto (DoctorCV)

- **Documentación sincronizada:** Cada vez que hagas cambios funcionales, de arquitectura, de comandos, de dependencias principales, de despliegue/CSP o de roadmap que deban reflejarse en la documentación pública, **actualiza tanto `README.md` como `README.txt`** en la misma tarea.
- **Gestor de paquetes:** Usa siempre `pnpm` (`pnpm add -E` para fijar versiones exactas sin `^` ni `~`).
- **Estilos:** Usa SCSS modular (`src/styles/`), nunca Tailwind CSS.
- **Privacidad y seguridad:** Ningún dato de CV debe enviarse a servidores externos ni registrarse en consola. Mantén el CSP estricto en `deploy/` y evita `dangerouslySetInnerHTML`, `innerHTML`, `alert()` y `confirm()`.
- **Idiomas:** Todo texto visible de la interfaz y contenido editorial debe vivir fuera de las páginas (en `src/i18n/` y `src/data/`).
