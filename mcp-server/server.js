const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { z } = require('zod');

const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;
const NVIDIA_MODEL = process.env.NVIDIA_MODEL;
const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';

const MAX_REINTENTOS = 5;
const ESPERA_ENTRE_REINTENTOS_MS = 4000;

const server = new McpServer({
  name: 'fiallos-revision-documentos',
  version: '1.0.0'
});

function construirPrompt(texto, nombreDocumento) {
  return `Analiza el siguiente documento llamado "${nombreDocumento}" y responde UNICAMENTE con un objeto JSON valido, sin texto adicional, con esta forma exacta:
{
  "tipo_documento": "",
  "resumen": "",
  "datos_relevantes": [],
  "observaciones": [],
  "inconsistencias": [],
  "recomendaciones": [],
  "estado_revision": ""
}

Contenido del documento:
${texto}`;
}

function sanearCaracteresControl(texto) {
  let resultado = '';
  let dentroDeCadena = false;
  let escapando = false;

  for (let i = 0; i < texto.length; i++) {
    const caracter = texto[i];
    const codigo = texto.charCodeAt(i);

    if (dentroDeCadena) {
      if (escapando) {
        resultado += caracter;
        escapando = false;
        continue;
      }
      if (caracter === '\\') {
        resultado += caracter;
        escapando = true;
        continue;
      }
      if (caracter === '"') {
        dentroDeCadena = false;
        resultado += caracter;
        continue;
      }
      if (codigo < 0x20) {
        if (caracter === '\n') resultado += '\\n';
        else if (caracter === '\r') resultado += '\\r';
        else if (caracter === '\t') resultado += '\\t';
        else resultado += '\\u' + codigo.toString(16).padStart(4, '0');
        continue;
      }
      resultado += caracter;
    } else {
      if (caracter === '"') {
        dentroDeCadena = true;
      }
      resultado += caracter;
    }
  }

  return resultado;
}

function extraerJson(texto) {
  const limpio = texto.replace(/```json/gi, '').replace(/```/g, '').trim();
  const inicio = limpio.indexOf('{');
  const fin = limpio.lastIndexOf('}');
  if (inicio === -1 || fin === -1) {
    throw new Error('La IA no devolvio un JSON valido');
  }
  const fragmentoJson = limpio.slice(inicio, fin + 1);
  const fragmentoSaneado = sanearCaracteresControl(fragmentoJson);
  return JSON.parse(fragmentoSaneado);
}

function esperar(milisegundos) {
  return new Promise((resolve) => setTimeout(resolve, milisegundos));
}

function esErrorTemporal(status, detalle) {
  if (status === 503 || status === 429) return true;
  if (detalle && detalle.toLowerCase().includes('resourceexhausted')) return true;
  return false;
}

async function llamarNvidiaUnaVez(texto, nombreDocumento) {
  const respuesta = await fetch(NVIDIA_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${NVIDIA_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: NVIDIA_MODEL,
      messages: [
        { role: 'system', content: 'Eres un asistente que analiza documentos administrativos y responde solo en formato JSON.' },
        { role: 'user', content: construirPrompt(texto, nombreDocumento) }
      ],
      temperature: 0.2,
      max_tokens: 1024
    })
  });

  if (!respuesta.ok) {
    const detalle = await respuesta.text();
    const error = new Error(`Error de NVIDIA (${respuesta.status}): ${detalle}`);
    error.status = respuesta.status;
    error.detalle = detalle;
    throw error;
  }

  const data = await respuesta.json();
  const contenido = data.choices?.[0]?.message?.content || '';
  return extraerJson(contenido);
}

async function consultarNvidia(texto, nombreDocumento) {
  if (!NVIDIA_API_KEY) {
    throw new Error('NVIDIA_API_KEY no esta configurada en el entorno');
  }

  let ultimoError = null;

  for (let intento = 1; intento <= MAX_REINTENTOS; intento++) {
    try {
      return await llamarNvidiaUnaVez(texto, nombreDocumento);
    } catch (error) {
      ultimoError = error;

      const esTemporal = esErrorTemporal(error.status, error.detalle);
      const quedanIntentos = intento < MAX_REINTENTOS;

      if (esTemporal && quedanIntentos) {
        await esperar(ESPERA_ENTRE_REINTENTOS_MS);
        continue;
      }

      throw error;
    }
  }

  throw ultimoError;
}

server.registerTool(
  'revisar_documento',
  {
    title: 'Revisar documento PDF',
    description: 'Analiza el texto extraido de un documento PDF y devuelve una revision estructurada',
    inputSchema: {
      texto: z.string().min(1),
      nombre_documento: z.string().optional()
    }
  },
  async ({ texto, nombre_documento }) => {
    try {
      const analisis = await consultarNvidia(texto, nombre_documento || 'documento');
      return {
        content: [{ type: 'text', text: JSON.stringify(analisis) }]
      };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: 'text', text: JSON.stringify({ error: error.message }) }]
      };
    }
  }
);

async function iniciar() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

iniciar();