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

   ![Botón de la pieza de puzle en la barra superior](botón_puzle.jpg)

  ![Opción Exportar cuestionario bajo el botón de la pieza de puzle](botón_puzle2.jpg)
  
## Uso

Al elegir **Exportar cuestionario** se abre un menú con los dos formatos de salida:

![Menú con las opciones Exportar a Hoja de cálculo y Exportar a formato GIFT (Moodle)](docs/Boton-puzle3.jpg)
