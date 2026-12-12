# Google Forms a Moodle (hoja de cálculo y GIFT)

Script de Google Apps Script que exporta un cuestionario de Google Forms a:

- una **hoja de cálculo** con cuatro columnas (tipo de pregunta, pregunta, opciones y respuesta correcta);
- un archivo **.txt en formato GIFT**, listo para importar en el Banco de preguntas de Moodle.

Se instala dentro del propio formulario y añade el menú **Exportar cuestionario** (icono de la pieza de puzle).

Más información: [Exportar cuestionarios de Google Form para Moodle (Educaptic)](https://educaptic.wordpress.com/2024/12/24/exportar-cuestionarios-de-google-form-para-moodle/).

## Instalación

1. Abre tu formulario en Google Forms.
2. Pulsa el menú de tres puntos (⋮) y elige **Apps Script**.

   ![Menú de tres puntos con la opción Apps Script](docs/Menú_Apps_Script.jpg)

3. Borra el contenido del editor y pega el código de [`Code.gs`](Code.gs).
4. Guarda el proyecto y recarga la página del formulario.
5. Aparecerá el botón de la pieza de puzle en la barra superior. Al pulsarlo se muestra la opción **Exportar cuestionario**.

   ![Botón de la pieza de puzle en la barra superior](docs/botón_puzle.jpg)

   ![Opción Exportar cuestionario bajo el botón de la pieza de puzle](docs/botón_puzle2.jpg)

La primera vez que lo uses, Google pedirá autorización para acceder a Formularios, Hojas de cálculo y Drive. Como es un script propio, se mostrará el aviso de «app no verificada»: elige *Configuración avanzada* y continúa.

## Uso

1. **Desde Google Forms**

Al elegir **Exportar cuestionario** se abre un menú con los dos formatos de salida:

![Menú con las opciones Exportar a Hoja de cálculo y Exportar a formato GIFT (Moodle)](docs/botón_puzle3.jpg)

- **Exportar a Hoja de cálculo**: crea una hoja en tu Drive con el título del formulario.
- **Exportar a formato GIFT (Moodle)**: crea en tu Drive un archivo `.txt` con el sufijo `_Moodle`.

2. **Desde Apps Script**

También puedes ejecutarlo desde el editor de Apps Script sin menú. En ese caso, **no olvides pegar el ID del formulario** entre las comillas de la constante `FORM_ID` y, después, ejecutar `exportarFormularioAHoja` o `exportarFormularioAGift`. El ID es la parte de la dirección del formulario que va entre `/d/` y `/edit`.

![Constante FORM_ID en el editor de Apps Script, con el ID del formulario pegado entre comillas](docs/ID_Forms.jpg)

## Importar en Moodle

Banco de preguntas > Importar > formato **GIFT** > codificación **UTF-8**. Las líneas que empiezan por `// REVISAR` indican preguntas que requieren intervención manual.

## Tipos de pregunta

| Tipo en Google Forms | Hoja de cálculo | GIFT |
|---|---|---|
| Opción múltiple y lista desplegable | Opciones y respuesta correcta | Pregunta de opción múltiple |
| Casillas de verificación | Opciones y respuestas correctas | Respuesta múltiple con pesos |
| Párrafo | Respuesta abierta | Ensayo |
| Respuesta corta | Respuesta abierta | Ensayo (a revisar) |
| Cuadrículas | Filas y columnas | Plantilla comentada (a revisar) |
| Otros (escala, fecha, hora...) | N/A | Omitida (comentario) |

## Limitaciones

- Para leer las respuestas correctas, el formulario debe estar en **modo cuestionario**.
- Apps Script no permite leer las respuestas correctas de las **cuadrículas** ni de las preguntas de **respuesta corta**.
- Con más de 10 opciones correctas o incorrectas en una pregunta de respuesta múltiple, Moodle podría rechazar los pesos calculados.
- Cada ejecución crea un archivo nuevo en la raíz de tu Drive.

## Créditos y licencia

Autor: Joaquín Mesa ([Educaptic](https://educaptic.wordpress.com/2024/12/24/exportar-cuestionarios-de-google-form-para-moodle/)). La primera versión del script surgió de una conversación con ChatGPT y fue revisada por Fran Melendo; versiones posteriores se desarrollaron con ayuda de Claude y otras herramientas de inteligencia artificial, y el autor las revisó y probó.

Licencia: [GNU Affero General Public License v3.0](LICENSE).
