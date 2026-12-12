# Google Forms a Moodle (hoja de cálculo y GIFT)

Script de Google Apps Script que exporta un cuestionario de Google Forms a:

- una **hoja de cálculo** con cuatro columnas (tipo de pregunta, pregunta, opciones y respuesta correcta);
- un archivo **.txt en formato GIFT**, listo para importar en el Banco de preguntas de Moodle.

Se instala dentro del propio formulario y añade el menú **Exportar cuestionario** (icono de la pieza de puzle).

Más información: [Exportar cuestionarios de Google Form para Moodle (Educaptic)](https://educaptic.wordpress.com/2024/12/24/exportar-cuestionarios-de-google-form-para-moodle/).

## Instalación

1. Abre tu formulario en Google Forms.
2. Pulsa el menú de tres puntos (⋮) y elige **Apps Script**.

   ![Menú de tres puntos con la opción Apps Script](Menú_Apps_Script.jpg)

3. Borra el contenido del editor y pega el código de [`Code.gs`](Code.gs).
4. Guarda el proyecto y recarga la página del formulario.
5. Aparecerá el botón de la pieza de puzle en la barra superior. Al pulsarlo se muestra la opción **Exportar cuestionario**.

   ![Botón de la pieza de puzle en la barra superior](botón puzle.jpg)

  ![Opción Exportar cuestionario bajo el botón de la pieza de puzle](Botón puzle2.jpg)
  ![Opción Exportar cuestionario bajo el botón de la pieza de puzle](Botón puzle3.jpg)


## Uso

- **Exportar a Hoja de cálculo**: crea una hoja en tu Drive con el título del formulario.
- **Exportar a formato GIFT (Moodle)**: crea en tu Drive un archivo `.txt` con el sufijo `_Moodle`.

También puedes ejecutarlo desde el editor de Apps Script sin menú: pega el ID del formulario en la constante `FORM_ID` y ejecuta `exportarFormularioAHoja` o `exportarFormularioAGift`.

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

Autor: Joaquín Mesa ([Educaptic](https://educaptic.wordpress.com/)). El código se desarrolló con asistencia de herramientas de inteligencia artificial y fue revisado y probado por el autor.

Licencia: [GNU Affero General Public License v3.0](https://www.gnu.org/licenses/agpl-3.0.html).
