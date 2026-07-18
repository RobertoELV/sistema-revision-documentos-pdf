const path = require('path');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');

const RUTA_SERVIDOR = process.env.MCP_SERVER_PATH
  ? path.resolve(__dirname, process.env.MCP_SERVER_PATH)
  : path.resolve(__dirname, '../mcp-server/server.js');

const TIMEOUT_MS = parseInt(process.env.MCP_TIMEOUT_MS, 10) || 60000;

function conTimeout(promesa, mensaje) {
  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error(mensaje)), TIMEOUT_MS);
  });
  return Promise.race([promesa, timeout]);
}

async function revisarDocumento(texto, nombreDocumento) {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [RUTA_SERVIDOR],
    env: {
      NVIDIA_API_KEY: process.env.NVIDIA_API_KEY,
      NVIDIA_MODEL: process.env.NVIDIA_MODEL
    }
  });

  const cliente = new Client({ name: 'fiallos-mcp-client', version: '1.0.0' });

  try {
    await conTimeout(cliente.connect(transport), 'Tiempo de espera agotado al conectar con el MCP server');

    const herramientas = await conTimeout(cliente.listTools(), 'Tiempo de espera agotado al listar herramientas');
    const existeHerramienta = herramientas.tools.some((h) => h.name === 'revisar_documento');

    if (!existeHerramienta) {
      throw new Error('La herramienta revisar_documento no esta disponible en el MCP server');
    }

    const resultado = await conTimeout(
      cliente.callTool({
        name: 'revisar_documento',
        arguments: { texto, nombre_documento: nombreDocumento }
      }),
      'Tiempo de espera agotado al ejecutar la herramienta'
    );

    const bloqueTexto = resultado.content.find((c) => c.type === 'text');
    if (!bloqueTexto) {
      throw new Error('El MCP server no devolvio contenido de texto');
    }

    const datos = JSON.parse(bloqueTexto.text);

    if (resultado.isError || datos.error) {
      throw new Error(datos.error || 'Error desconocido del MCP server');
    }

    return datos;
  } finally {
    await cliente.close().catch(() => {});
  }
}

module.exports = { revisarDocumento };
