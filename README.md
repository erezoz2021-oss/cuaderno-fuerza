# Cuaderno de fuerza

App web instalable (PWA) para guiar y registrar el plan de fuerza basado en el
Position Stand del ACSM 2026 (Currier et al.). No depende de Claude: funciona sin conexión
y guarda los datos en el propio dispositivo (localStorage).

## Archivos

- `index.html` — toda la app: Hoy (sesión guiada), Análisis, Historial y Guía
- `sw.js` — modo sin conexión. **Al cambiar la app, sube `VERSION`** para que el móvil descargue la nueva
- `manifest.json`, `icono-192.png`, `icono-512.png` — instalación en la pantalla de inicio

## Sincronización automática (GitHub privado)

Los datos se suben solos al archivo `sesiones.json` de un repositorio **privado**
(por defecto `erezoz2021-oss/cuaderno-fuerza-datos`). Esto pasa al abrir la app, al terminar
o salir de una sesión, 3 minutos después de cada cambio, al recuperar la conexión y con
«Sincronizar ahora». Si el móvil y el ordenador tocan la misma sesión, gana la versión más reciente.

Configuración (una vez en cada dispositivo):

1. En GitHub crea un *fine-grained token*: Settings → Developer settings → Personal access tokens →
   Fine-grained → acceso **solo** al repositorio `cuaderno-fuerza-datos`, permiso
   **Contents: Read and write**.
2. En la app: Guía → Sincronización automática → pega la clave → «Guardar y sincronizar».

La clave se guarda solo en ese dispositivo y nunca se sube a ningún repositorio.

## Plan

Vistazo por grupo muscular (series directas por semana y qué ejercicios las aportan) y lista de
ejercicios de cada día. En cada uno, «Cambiar» permite ponerle otro nombre, cambiarlo por otro del
catálogo o crear uno nuevo. La personalización se guarda en `settings.plan` (`names`, `custom`,
`slots`) y viaja en `sesiones.json` con la sincronización.

## Análisis

Fuerza estimada (1RM de Epley) por ejercicio, estado de cada ejercicio (progresa, estable,
estancado o molestias lumbares), volumen semanal por músculo, molestia lumbar y constancia.
En pantalla ancha (ordenador) los gráficos se muestran en dos columnas.

## Copias manuales

Guía → «Exportar copia» / «Importar copia» (la importación fusiona y gana lo más reciente).

## Probar en el ordenador

```
python -m http.server 8791 --directory .
```
y abre http://localhost:8791
