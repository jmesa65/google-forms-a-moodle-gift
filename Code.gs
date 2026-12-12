/**
 * EXPORTAR GOOGLE FORMS A HOJA DE CÁLCULO O A FORMATO GIFT (Moodle)
 *
 * Autor: Joaquín Mesa (https://educaptic.wordpress.com/)
 * Licencia: GNU Affero General Public License v3 (AGPL v3)
 *
 * Instalación vinculada al formulario (recomendada para usar el menú):
 *  1. Abre tu formulario en Google Forms y ve al menú de tres puntos (⋮) -> Apps Script.
 *  2. Pega este código, guarda y recarga la página del formulario.
 *  3. Aparecerá el menú "Exportar cuestionario" en el icono de Complementos (pieza de puzle).
 *     La primera vez, Google pedirá autorización (Formularios, Hojas de cálculo y Drive).
 *
 * Uso independiente (sin menú):
 *  Pega el ID del formulario en FORM_ID y ejecuta la función deseada desde el editor.
 *
 * Requisito: para leer las respuestas correctas, el formulario debe estar
 * configurado como cuestionario.
 *
 * Limitaciones de Apps Script: no se pueden leer las respuestas correctas de
 * las cuadrículas ni de las preguntas de texto (corto o párrafo).
 */

// Déjalo vacío si el script está vinculado al propio formulario.
const FORM_ID = '';

// Separador entre opciones (y entre respuestas correctas) en la hoja de cálculo.
// Cámbialo por '\n' si prefieres ver cada opción en una línea distinta.
const SEPARADOR = ' ## ';

// Elementos del formulario que no son preguntas y se omiten.
const TIPOS_OMITIDOS = ['SECTION_HEADER', 'PAGE_BREAK', 'IMAGE', 'VIDEO'];


// =====================================================================
// MENÚ
// =====================================================================

// Crea el menú personalizado cada vez que se abre el formulario en modo edición.
function onOpen() {
  FormApp.getUi()
    .createMenu('Exportar cuestionario')
    .addItem('Exportar a Hoja de cálculo', 'exportarFormularioAHoja')
    .addItem('Exportar a formato GIFT (Moodle)', 'exportarFormularioAGift')
    .addToUi();
}


// Funciones públicas asociadas al menú. Ejecutan la exportación dentro de un
// envoltorio que muestra los errores al usuario en lugar de ocultarlos en el registro.
function exportarFormularioAHoja() {
  ejecutarSeguro_(generarHoja_);
}

function exportarFormularioAGift() {
  ejecutarSeguro_(generarGift_);
}


// =====================================================================
// EXPORTACIÓN A HOJA DE CÁLCULO
// =====================================================================
function generarHoja_() {
  // Abre el formulario (por ID o, si el script está vinculado, el formulario activo)
  const form = obtenerFormulario_();
  const esCuestionario = form.isQuiz();

  // Avisa si no es un cuestionario: en ese caso isCorrectAnswer() siempre devuelve false
  if (!esCuestionario) {
    Logger.log('Aviso: el formulario no está en modo cuestionario; ' +
               'no se podrán leer las respuestas correctas.');
  }

  // Acumulador de filas: se escriben todas de una vez al final (más rápido que appendRow)
  const filas = [
    ['Tipo de Pregunta', 'Pregunta', 'Opciones de Respuesta', 'Respuesta Correcta']
  ];

  // Recorre todos los elementos del formulario, en el orden en que aparecen
  form.getItems().forEach(function (item) {
    const tipo = item.getType().toString();

    // Omite los elementos de estructura o multimedia que no son preguntas
    if (TIPOS_OMITIDOS.includes(tipo)) return;

    // Valores por defecto: se sobrescriben según el tipo de pregunta
    let opciones = [];
    let correcta = 'No disponible';

    switch (tipo) {

      // Opción múltiple (un solo botón de radio)
      case 'MULTIPLE_CHOICE':
        ({ opciones, correcta } = procesarOpciones_(item.asMultipleChoiceItem().getChoices()));
        break;

      // Casillas de verificación (admiten varias respuestas correctas)
      case 'CHECKBOX':
        ({ opciones, correcta } = procesarOpciones_(item.asCheckboxItem().getChoices()));
        break;

      // Lista desplegable
      case 'LIST':
        ({ opciones, correcta } = procesarOpciones_(item.asListItem().getChoices()));
        break;

      // Cuadrícula de opción múltiple.
      // Apps Script no permite leer respuestas correctas en cuadrículas: se revisan a mano.
      case 'GRID': {
        const grid = item.asGridItem();
        opciones = describirCuadricula_(grid.getRows(), grid.getColumns());
        break;
      }

      // Cuadrícula de casillas de verificación (misma limitación que la anterior)
      case 'CHECKBOX_GRID': {
        const cbGrid = item.asCheckboxGridItem();
        opciones = describirCuadricula_(cbGrid.getRows(), cbGrid.getColumns());
        break;
      }

      // Respuesta corta y párrafo: no hay opciones y Apps Script no expone la clave de respuesta
      case 'TEXT':
      case 'PARAGRAPH_TEXT':
        opciones = ['Respuesta abierta'];
        break;

      // Cualquier otro tipo (escala, fecha, hora, archivo...) no se procesa
      default:
        opciones = ['N/A'];
    }

    // Añade una fila por pregunta
    filas.push([tipo, item.getTitle(), opciones.join(SEPARADOR), correcta]);
  });

  // Crea la hoja de cálculo usando el título del propio formulario como nombre
  const ss = SpreadsheetApp.create(form.getTitle() || 'Preguntas de Google Forms');
  const hoja = ss.getActiveSheet();

  // Escribe todas las filas de una vez.
  // El formato '@' (texto) evita que Sheets convierta datos en números, fechas o fórmulas.
  const rango = hoja.getRange(1, 1, filas.length, filas[0].length);
  rango.setNumberFormat('@');
  rango.setValues(filas);
  rango.setWrap(true); // ajusta el texto para ver el contenido completo de cada celda

  // Presentación: cabecera en negrita y fija al desplazarse
  hoja.getRange(1, 1, 1, filas[0].length).setFontWeight('bold');
  hoja.setFrozenRows(1);

  // Mensaje final para el usuario (el total no cuenta la fila de cabecera)
  const totalPreguntas = filas.length - 1;
  const aviso = esCuestionario
    ? ''
    : ' Aviso: el formulario no está en modo cuestionario (respuestas no disponibles).';

  mostrarResultado_(
    'Exportación a Hoja de cálculo',
    'Preguntas exportadas: ' + totalPreguntas + '.' + aviso,
    ss.getUrl(),
    'Abrir hoja de cálculo'
  );
}


// =====================================================================
// EXPORTACIÓN A FORMATO GIFT (MOODLE)
// =====================================================================
function generarGift_() {
  const form = obtenerFormulario_();
  const esCuestionario = form.isQuiz();
  const tituloForm = (form.getTitle() || 'Preguntas_Google_Forms').trim();

  if (!esCuestionario) {
    Logger.log('Aviso: el formulario no está en modo cuestionario; ' +
               'las preguntas de opción múltiple saldrán comentadas para revisión.');
  }

  // Cabecera de categoría de Moodle (evita '/' para no crear subcategorías por error)
  const categoria = tituloForm.replace(/\//g, '-');
  const bloques = [
    '// Exportado desde Google Forms: ' + tituloForm,
    '$CATEGORY: ' + categoria
  ];

  // Contador de preguntas (genera los códigos P01, P02...) y de las que requieren revisión manual
  let contador = 0;
  let pendientesRevision = 0;

  form.getItems().forEach(function (item) {
    const tipo = item.getType().toString();
    if (TIPOS_OMITIDOS.includes(tipo)) return;

    contador++;
    const codigo = 'P' + String(contador).padStart(2, '0');

    // Título + descripción de la pregunta, con los caracteres reservados de GIFT escapados
    const enunciado = escaparGift_(formatearEnunciado_(item));

    switch (tipo) {

      // Opción múltiple y lista desplegable: se tratan igual
      case 'MULTIPLE_CHOICE':
      case 'LIST': {
        const choices = tipo === 'MULTIPLE_CHOICE'
          ? item.asMultipleChoiceItem().getChoices()
          : item.asListItem().getChoices();
        const resultado = construirOpcionesGift_(codigo, enunciado, choices, false);
        bloques.push(resultado.bloque);
        if (resultado.revisar) pendientesRevision++;
        break;
      }

      // Casillas de verificación: admiten varias respuestas correctas
      case 'CHECKBOX': {
        const choices = item.asCheckboxItem().getChoices();
        const resultado = construirOpcionesGift_(codigo, enunciado, choices, true);
        bloques.push(resultado.bloque);
        if (resultado.revisar) pendientesRevision++;
        break;
      }

      // Párrafo: se exporta como ensayo ({} vacío), de corrección manual en Moodle
      case 'PARAGRAPH_TEXT':
        bloques.push('::' + codigo + ':: ' + enunciado + ' {}');
        break;

      // Respuesta corta: Apps Script no expone la clave, así que se exporta como ensayo
      case 'TEXT':
        pendientesRevision++;
        bloques.push(
          '// REVISAR (' + codigo + '): Pregunta de respuesta corta en Forms (Apps Script no expone la clave).\n' +
          '// Se exporta como ensayo; sustituye {} por {=respuesta correcta} si quieres autocorrección.\n' +
          '::' + codigo + ':: ' + enunciado + ' {}'
        );
        break;

      // Cuadrícula de opción múltiple: se deja una plantilla comentada de emparejamiento
      case 'GRID': {
        pendientesRevision++;
        const grid = item.asGridItem();
        const columnas = grid.getColumns().join(', ');

        // Una línea de emparejamiento por fila, con la columna correcta por rellenar
        const pares = grid.getRows().map(function (fila) {
          return '//   =' + escaparGift_(fila) + ' -> COLUMNA_CORRECTA';
        }).join('\n');

        bloques.push(
          '// REVISAR (' + codigo + '): Cuadrícula de opción múltiple (Apps Script no lee las respuestas correctas).\n' +
          '// Columnas disponibles: ' + columnas + '\n' +
          '// Rellena COLUMNA_CORRECTA y elimina las barras // para importar como emparejamiento:\n' +
          // comentarLineas_ evita que un enunciado de varias líneas deje texto sin comentar
          comentarLineas_('::' + codigo + ':: ' + enunciado + ' {') + '\n' +
          pares + '\n' +
          '// }'
        );
        break;
      }

      // Cuadrícula de casillas: no tiene equivalente directo en GIFT, solo se documenta
      case 'CHECKBOX_GRID': {
        pendientesRevision++;
        const cbGrid = item.asCheckboxGridItem();
        const detalle = describirCuadricula_(cbGrid.getRows(), cbGrid.getColumns())
          .map(function (linea) { return '//   ' + linea; })
          .join('\n');

        bloques.push(
          '// REVISAR (' + codigo + '): Cuadrícula de casillas (sin equivalente directo en GIFT).\n' +
          '// Enunciado: ' + item.getTitle() + '\n' +
          detalle
        );
        break;
      }

      // Otros tipos (escala, fecha, hora...): se deja constancia de que se han omitido
      default:
        pendientesRevision++;
        bloques.push(
          '// OMITIDA (' + codigo + ', tipo ' + tipo + '): ' + item.getTitle()
        );
    }
  });

  // Une todos los bloques con una línea en blanco entre preguntas y guarda el .txt en Drive
  const contenidoGift = bloques.join('\n\n') + '\n';
  const nombreArchivo = tituloForm + '_Moodle.txt';
  const archivo = DriveApp.createFile(nombreArchivo, contenidoGift, MimeType.PLAIN_TEXT);

  // Mensaje final para el usuario
  const resumen = 'Preguntas procesadas: ' + contador +
                  ' | Pendientes de revisión manual: ' + pendientesRevision + '.';
  const aviso = esCuestionario
    ? ''
    : ' Aviso: el formulario no está en modo cuestionario.';

  mostrarResultado_(
    'Exportación a GIFT (Moodle)',
    resumen + aviso,
    archivo.getUrl(),
    'Abrir archivo .txt en Google Drive'
  );
}


// =====================================================================
// FUNCIONES AUXILIARES PRIVADAS (no aparecen en el selector de ejecución)
// =====================================================================

// Ejecuta una acción y, si falla, muestra el error en una ventana (menú) o lo relanza
// (ejecución desde el editor), de modo que el usuario nunca se quede sin respuesta.
function ejecutarSeguro_(accion) {
  try {
    accion();
  } catch (e) {
    Logger.log('Error: ' + e.message);
    try {
      const ui = FormApp.getUi();
      ui.alert('No se pudo completar la exportación', e.message, ui.ButtonSet.OK);
    } catch (sinInterfaz) {
      // Ejecución desde el editor sin interfaz de formulario: se relanza el error original.
      throw e;
    }
  }
}


// Devuelve el formulario indicado en FORM_ID o, si está vacío, el formulario al que
// está vinculado el script. Si no hay ninguno, lanza un error explicativo.
function obtenerFormulario_() {
  const id = FORM_ID.trim();
  if (id) return FormApp.openById(id);
  const activo = FormApp.getActiveForm();
  if (activo) return activo;
  throw new Error('Indica el ID del formulario en FORM_ID o ejecuta el script desde el propio formulario.');
}


// Función auxiliar para extraer opciones y todas las respuestas correctas sin duplicar llamadas.
// Recibe la lista de opciones (choices) de una pregunta y devuelve:
//   opciones: array con el texto de cada opción
//   correcta: texto de todas las opciones correctas unidas con SEPARADOR
//             (o 'No disponible' si no hay ninguna marcada como correcta)
function procesarOpciones_(choices) {
  // Texto de todas las opciones, en orden
  const opciones = choices.map(function (c) {
    return c.getValue();
  });

  // Solo las opciones marcadas como correctas (puede haber varias en CHECKBOX)
  const correctas = choices
    .filter(function (c) { return c.isCorrectAnswer(); })
    .map(function (c) { return c.getValue(); });

  return {
    opciones: opciones,
    correcta: correctas.length ? correctas.join(SEPARADOR) : 'No disponible'
  };
}


// Convierte una cuadrícula en un texto legible: una entrada por fila,
// con las columnas (opciones comunes) separadas por comas.
// Ejemplo: 'Fila: Madrid, Opciones: Muy bien, Bien, Mal'
function describirCuadricula_(filas, columnas) {
  return filas.map(function (fila) {
    return 'Fila: ' + fila + ', Opciones: ' + columnas.join(', ');
  });
}


// Combina el título y la descripción (helpText) de la pregunta si esta existe.
function formatearEnunciado_(item) {
  const titulo = (item.getTitle() || 'Sin enunciado').trim();
  const descripcion = (item.getHelpText() || '').trim();
  return descripcion ? titulo + '\n' + descripcion : titulo;
}


// Escapa los caracteres reservados de GIFT (\ ~ = # { } :) y elimina líneas en blanco
// internas para que Moodle no parta la pregunta en dos.
function escaparGift_(texto) {
  if (!texto) return '';
  return String(texto)
    .replace(/\r\n?/g, '\n')          // unifica los saltos de línea
    .replace(/\n{2,}/g, '\n')         // elimina líneas en blanco internas
    .replace(/[\\~=#{}:]/g, '\\$&')   // antepone '\' a cada carácter reservado
    .trim();
}


// Antepone '// ' a cada línea de un texto para que Moodle lo ignore por completo.
// Necesario cuando el enunciado ocupa varias líneas (título + descripción) dentro de un bloque comentado.
function comentarLineas_(texto) {
  return String(texto).split('\n').map(function (linea) {
    return '// ' + linea;
  }).join('\n');
}


// Genera el bloque GIFT para preguntas cerradas (opción múltiple, desplegable y casillas).
// Devuelve { bloque: texto GIFT, revisar: true si requiere revisión manual }.
function construirOpcionesGift_(codigo, enunciado, choices, esCasillas) {
  const correctas = choices.filter(function (c) { return c.isCorrectAnswer(); });
  const incorrectas = choices.filter(function (c) { return !c.isCorrectAnswer(); });

  // CASO 1: no hay respuesta correcta marcada.
  // Se comenta el bloque entero para no bloquear la importación en Moodle.
  if (correctas.length === 0) {
    const lineas = choices.map(function (c) {
      return '//   ~' + escaparGift_(c.getValue());
    }).join('\n');

    return {
      revisar: true,
      bloque:
        '// REVISAR (' + codigo + '): Sin respuesta correcta marcada en Google Forms.\n' +
        '// Cambia ~ por = en la opción correcta y elimina las barras //:\n' +
        // comentarLineas_ evita que un enunciado de varias líneas deje texto sin comentar
        comentarLineas_('::' + codigo + ':: ' + enunciado + ' {') + '\n' +
        lineas + '\n' +
        '// }'
    };
  }

  // CASO 2: respuesta única estándar (opción múltiple o lista con una sola correcta).
  // La correcta lleva '=' y las demás '~'.
  if (!esCasillas && correctas.length === 1) {
    const lineas = choices.map(function (c) {
      const prefijo = c.isCorrectAnswer() ? '=' : '~';
      return '  ' + prefijo + escaparGift_(c.getValue());
    }).join('\n');

    return {
      revisar: false,
      bloque: '::' + codigo + ':: ' + enunciado + ' {\n' + lineas + '\n}'
    };
  }

  // CASO 3: respuesta múltiple (casillas o preguntas con más de una opción correcta).
  // Las correctas se reparten el 100 % positivo y las incorrectas el 100 % negativo,
  // de modo que marcar todas las opciones no suma puntos.
  const pesoPositivo = pesoMoodle_(correctas.length);
  const pesoNegativo = incorrectas.length > 0 ? pesoMoodle_(incorrectas.length) : '0';

  const lineas = choices.map(function (c) {
    const peso = c.isCorrectAnswer() ? pesoPositivo : '-' + pesoNegativo;
    return '  ~%' + peso + '%' + escaparGift_(c.getValue());
  }).join('\n');

  return {
    revisar: false,
    bloque: '::' + codigo + ':: ' + enunciado + ' {\n' + lineas + '\n}'
  };
}


// Devuelve las fracciones decimales aceptadas por el importador de Moodle
// según el número de opciones entre las que se reparte el 100 %.
// Atención: con más de 10 opciones el cálculo de reserva puede dar un valor
// que Moodle no reconozca y rechace la importación de esa pregunta.
function pesoMoodle_(cantidad) {
  const mapa = {
    1: '100',
    2: '50',
    3: '33.33333',
    4: '25',
    5: '20',
    6: '16.66667',
    7: '14.28571',
    8: '12.5',
    9: '11.11111',
    10: '10'
  };
  return mapa[cantidad] || Number((100 / cantidad).toFixed(5)).toString();
}


// Registra el resultado en Logger y muestra una ventana con enlace clicable si hay interfaz disponible.
function mostrarResultado_(titulo, mensaje, url, textoEnlace) {
  Logger.log(titulo + ' - ' + mensaje + ' Enlace: ' + url);

  let ui;
  try {
    ui = FormApp.getUi();
  } catch (e) {
    // Ejecución desde script independiente sin interfaz de formulario.
    return;
  }

  // Ventana modal con el mensaje y un botón-enlace. Todo el texto se escapa para evitar HTML inyectado.
  const html = HtmlService.createHtmlOutput(
    '<div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.5; padding: 4px;">' +
      '<p style="margin-top: 0;">' + escaparHtml_(mensaje) + '</p>' +
      '<p><a href="' + escaparHtml_(url) + '" target="_blank" rel="noopener noreferrer" ' +
         'style="display: inline-block; padding: 8px 14px; background: #1a73e8; color: #fff; ' +
         'text-decoration: none; border-radius: 4px;">' + escaparHtml_(textoEnlace) + '</a></p>' +
    '</div>'
  )
    .setWidth(420)
    .setHeight(170);

  ui.showModalDialog(html, titulo);
}


// Escapa los caracteres especiales de HTML en un texto.
function escaparHtml_(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
