const db = require('../db');
const { extraerTextoPdf } = require('../pdfExtractor');
const mcpClient = require('../../../mcp-client/client');

async function listar(req, res) {
  try {
    const { estado, fecha_inicio, fecha_fin } = req.query;

    let documentos;
    if (estado) {
      documentos = await db.consultarDocumentosPorEstado(estado);
    } else if (fecha_inicio && fecha_fin) {
      documentos = await db.consultarDocumentosPorFecha(fecha_inicio, fecha_fin);
    } else {
      documentos = await db.consultarDocumentos();
    }

    res.status(200).json({ ok: true, datos: documentos });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al consultar documentos', error: error.message });
  }
}

async function obtener(req, res) {
  try {
    const { id } = req.params;
    if (!id || isNaN(id)) {
      return res.status(400).json({ ok: false, mensaje: 'El codigo de documento no es valido' });
    }

    const documento = await db.consultarDocumentoPorCodigo(id);
    if (!documento) {
      return res.status(404).json({ ok: false, mensaje: 'Documento no encontrado' });
    }

    res.status(200).json({ ok: true, datos: documento });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al consultar el documento', error: error.message });
  }
}

async function revisar(req, res) {
  const { cod_documento, ruta_archivo, nom_documento } = req.body;

  if (!cod_documento || !ruta_archivo) {
    return res.status(400).json({ ok: false, mensaje: 'cod_documento y ruta_archivo son obligatorios' });
  }

  try {
    const extraccion = await extraerTextoPdf(ruta_archivo);

    const analisis = await mcpClient.revisarDocumento(extraccion.textoParaAnalisis, nom_documento);

    await db.actualizarRevision({
      codDocumento: cod_documento,
      tipDocumento: analisis.tipo_documento || null,
      texExtraido: extraccion.textoCompleto,
      resRevision: JSON.stringify({
        resumen: analisis.resumen,
        datos_relevantes: analisis.datos_relevantes,
        truncado: extraccion.truncado
      }),
      obsRevision: JSON.stringify(analisis.observaciones || []),
      recRevision: JSON.stringify(analisis.recomendaciones || []),
      modIa: process.env.NVIDIA_MODEL,
      estDocumento: 'REVISADO',
      menError: null
    });

    res.status(200).json({ ok: true, mensaje: 'Documento revisado correctamente', datos: analisis });
  } catch (error) {
    await db.actualizarRevision({
      codDocumento: cod_documento,
      tipDocumento: null,
      texExtraido: null,
      resRevision: null,
      obsRevision: null,
      recRevision: null,
      modIa: process.env.NVIDIA_MODEL,
      estDocumento: 'ERROR',
      menError: error.message
    }).catch(() => {});

    res.status(502).json({ ok: false, mensaje: 'No se pudo completar la revision del documento', error: error.message });
  }
}

async function actualizarResultado(req, res) {
  const { id } = req.params;
  const {
    tipo_documento, resumen, datos_relevantes, observaciones,
    inconsistencias, recomendaciones, estado_revision, modelo_ia, mensaje_error
  } = req.body;

  if (!id || isNaN(id)) {
    return res.status(400).json({ ok: false, mensaje: 'El codigo de documento no es valido' });
  }

  try {
    const documento = await db.consultarDocumentoPorCodigo(id);
    if (!documento) {
      return res.status(404).json({ ok: false, mensaje: 'Documento no encontrado' });
    }

    await db.actualizarRevision({
      codDocumento: id,
      tipDocumento: tipo_documento || null,
      texExtraido: null,
      resRevision: resumen ? JSON.stringify({ resumen, datos_relevantes, inconsistencias }) : null,
      obsRevision: observaciones ? JSON.stringify(observaciones) : null,
      recRevision: recomendaciones ? JSON.stringify(recomendaciones) : null,
      modIa: modelo_ia || null,
      estDocumento: estado_revision || 'REVISADO',
      menError: mensaje_error || null
    });

    res.status(200).json({ ok: true, mensaje: 'Resultado actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar el resultado', error: error.message });
  }
}

module.exports = { listar, obtener, revisar, actualizarResultado };
