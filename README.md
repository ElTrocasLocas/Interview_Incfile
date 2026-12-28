# Automatización de tareas

Asistente de escritorio para copiar hasta cinco tarjetas de Trello a Todoist con Puppeteer.

## Instalación

Usa Node.js 20 o posterior y ejecuta `npm ci`. Copia `.env.example` a `.env` y configura `TRELLO_BOARD_URL` con el tablero que deseas leer. No subas credenciales ni archivos `.env`.

## Uso

```sh
npm start
npm start -- --apply
```

El primer comando abre el navegador y muestra una vista previa. Inicia sesión manualmente en Trello cuando se solicite. Con `--apply`, inicia sesión en Todoist, abre el proyecto de destino y confirma con SI. Revisa las tareas creadas antes de repetir una ejecución interrumpida para evitar duplicados.

Los selectores de las interfaces pueden cambiar. Puedes configurar `TRELLO_CARD_SELECTOR` y `TODOIST_TASK_SELECTOR` en `.env`. El selector de Trello debe identificar el texto de cada tarjeta. El de Todoist debe identificar el editor de tareas. La integración requiere comprobación con las interfaces actuales.

## Pruebas

`npm test` verifica el procesamiento de tarjetas sin abrir servicios externos.
