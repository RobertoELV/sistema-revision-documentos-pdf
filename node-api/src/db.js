const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: true
});

async function registrarDocumento({ nomDocumento, nomArchivo, rutArchivo, tamArchivo, usrAdd }) {
  const conexion = await pool.getConnection();
  try {
    await conexion.query(
      'CALL sp_registrar_documento(?, ?, ?, ?, ?, @cod_documento)',
      [nomDocumento, nomArchivo, rutArchivo, tamArchivo, usrAdd]
    );
    const [filas] = await conexion.query('SELECT @cod_documento AS cod_documento');
    return filas[0].cod_documento;
  } finally {
    conexion.release();
  }
}

async function actualizarRevision(datos) {
  const {
    codDocumento, tipDocumento, texExtraido, resRevision,
    obsRevision, recRevision, modIa, estDocumento, menError
  } = datos;

  await pool.query(
    'CALL sp_actualizar_revision(?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [codDocumento, tipDocumento, texExtraido, resRevision, obsRevision, recRevision, modIa, estDocumento, menError]
  );
}

async function consultarDocumentos() {
  const [resultados] = await pool.query('CALL sp_consultar_documentos()');
  return resultados[0];
}

async function consultarDocumentoPorCodigo(codDocumento) {
  const [resultados] = await pool.query('CALL sp_consultar_documento_por_codigo(?)', [codDocumento]);
  return resultados[0][0] || null;
}

async function consultarDocumentosPorEstado(estDocumento) {
  const [resultados] = await pool.query('CALL sp_consultar_documentos_por_estado(?)', [estDocumento]);
  return resultados[0];
}

async function consultarDocumentosPorFecha(fechaInicio, fechaFin) {
  const [resultados] = await pool.query('CALL sp_consultar_documentos_por_fecha(?, ?)', [fechaInicio, fechaFin]);
  return resultados[0];
}

module.exports = {
  pool,
  registrarDocumento,
  actualizarRevision,
  consultarDocumentos,
  consultarDocumentoPorCodigo,
  consultarDocumentosPorEstado,
  consultarDocumentosPorFecha
};
