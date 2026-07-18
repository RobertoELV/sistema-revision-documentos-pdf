const fs = require('fs');
const pdfParse = require('pdf-parse');

const MAX_SIZE_BYTES = (parseInt(process.env.MAX_PDF_SIZE_MB, 10) || 10) * 1024 * 1024;
const MAX_CARACTERES = parseInt(process.env.MAX_TEXTO_CARACTERES, 10) || 12000;

function esPdfValido(buffer) {
  if (!buffer || buffer.length < 5) return false;
  const cabecera = buffer.slice(0, 5).toString('utf8');
  return cabecera === '%PDF-';
}

function dividirEnFragmentos(texto, tamanioFragmento) {
  const fragmentos = [];
  for (let i = 0; i < texto.length; i += tamanioFragmento) {
    fragmentos.push(texto.slice(i, i + tamanioFragmento));
  }
  return fragmentos;
}

async function extraerTextoPdf(rutaArchivo) {
  if (!fs.existsSync(rutaArchivo)) {
    const error = new Error('El archivo no existe en la ruta indicada');
    error.codigo = 'ARCHIVO_NO_ENCONTRADO';
    throw error;
  }

  const estadisticas = fs.statSync(rutaArchivo);

  if (estadisticas.size === 0) {
    const error = new Error('El archivo esta vacio');
    error.codigo = 'ARCHIVO_VACIO';
    throw error;
  }

  if (estadisticas.size > MAX_SIZE_BYTES) {
    const error = new Error('El archivo excede el tamanio maximo permitido');
    error.codigo = 'ARCHIVO_MUY_GRANDE';
    throw error;
  }

  const buffer = fs.readFileSync(rutaArchivo);

  if (!esPdfValido(buffer)) {
    const error = new Error('El archivo no es un PDF valido');
    error.codigo = 'FORMATO_INVALIDO';
    throw error;
  }

  const resultado = await pdfParse(buffer);
  const textoCompleto = (resultado.text || '').trim();

  if (!textoCompleto) {
    const error = new Error('El documento no contiene texto extraible');
    error.codigo = 'SIN_TEXTO';
    throw error;
  }

  const fragmentos = dividirEnFragmentos(textoCompleto, MAX_CARACTERES);
  const textoTruncado = fragmentos.length > 1;

  return {
    textoCompleto,
    textoParaAnalisis: fragmentos[0],
    totalFragmentos: fragmentos.length,
    truncado: textoTruncado,
    totalPaginas: resultado.numpages
  };
}

module.exports = { extraerTextoPdf };
