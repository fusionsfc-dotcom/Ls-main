import { createHash } from 'node:crypto';

// Server-only data. One primary digest per institution, plus explicit aliases.
export const primaryDigests = Object.freeze([
  '464b2355f07abcbb001063f86ecf148699c2514a72094b2e6d3b7d9ed1b74712',
  '4ed7a5a50a847ec708c76c04bbe2580a8991c9de4697d5aa012a6488d64ef0b9',
  '71e196db1630395c470b6c0cceba8a611e42bfc8ffe128c7aa7a66a94b4261e4',
  '78dd10bb7953b632a351a034c562a40fc2d9ed8dc02a5c17be382657c5bfde56',
  '928c412d37d7dbb999c1d2579b17a98d6f81e72fadad188aafa0805fb08891e6',
  'a67dcab1895547e18dd01ab9505f5c2607d4aabb06074c65abebc1468dfb621e',
  '84cf16c86e8e8f01918817074f3fcace090feb9cd6e101529bf474cca028873e',
  '604eb802893cadc7254fd60c90874b03fd1cdf441bf2f7b8586bbc90b4e00c74',
  '426aab4d32e0c83bd26c1b34e62e04ddc4174bc4c7e46227693e0647bbf328dc',
  '0a477b135a334840dd6acfc39b8cbbfb97e9e6c4d2819723e1e8d63e7e566464',
]);
const aliasDigests = Object.freeze([
  'd8c4811736fcc31f4232d822abb39c524a36cac7dd2c98acf852f593d9e9064f',
]);
const excludedDigests = new Set([...primaryDigests, ...aliasDigests]);

export const localDiagnosisEndpoint = '/api/local-free-diagnosis';
const topics = new Set(['search', 'website', 'booking', 'opening']);
const replyMethods = new Set(['phone', 'email']);

export function normalizeInstitutionName(name) {
  return name.normalize('NFKC').toLowerCase()
    .replace(/\(\s*주\s*\)/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .replace(/^(?:의료법인|재단법인|주식회사|사단법인|유한회사)+/u, '')
    .replace(/(?:암요양병원|요양병원|한방병원|재활병원|종합병원|한의원|치과의원|병원|의원)$/u, '');
}

export function institutionDigest(name) {
  return createHash('sha256').update(normalizeInstitutionName(name), 'utf8').digest('hex');
}

// These legacy marketing modules contain historical project names in text,
// including image descriptions. Filter them before either renderer bundles them.
export const legacyPublicHospitalSource = /(?:^|\/)src\/app\/(?:data\/hospitalProjects\.ts|components\/OurClients\.tsx|pages\/(?:About|Healthcare|Home|HospitalServices|JejuHealthcare|Projects)\.tsx)$/;

export function redactPublicHospitalNames(source, digests = excludedDigests) {
  const institutionNames = /(?<![\p{L}\p{N}])(?=([\p{Script=Hangul}A-Za-z0-9][\p{Script=Hangul}A-Za-z0-9 ·ㆍ-]{1,26}?(?:암요양병원|요양병원|한방병원|재활병원|종합병원|한의원|치과의원|병원|의원))(?=$|[^\p{L}\p{N}]|(?:에서|은|는|이|가|을|를|과|와|의|에)(?![\p{L}\p{N}])))/gu;
  let result = '';
  let cursor = 0;
  for (const match of source.matchAll(institutionNames)) {
    const name = match[1];
    if (match.index < cursor || !digests.has(institutionDigest(name))) continue;
    result += source.slice(cursor, match.index) + '비공개 기관';
    cursor = match.index + name.length;
  }
  return result + source.slice(cursor);
}

function isPublicWebAddress(value) {
  if (typeof value !== 'string' || value.length > 2048 || !/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/\.$/, '');
    return !url.username && !url.password && /\.[a-z][a-z0-9-]*$/i.test(host)
      && !/\.(?:localhost|local|internal|test|invalid)$/i.test(host);
  } catch {
    return false;
  }
}

export function canAcceptDiagnosis(payload, digests = excludedDigests) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
  const { institution, url, concern, replyMethod } = payload;
  if (Object.keys(payload).length !== 4 ||
      typeof institution !== 'string' || institution.length > 100 ||
      !normalizeInstitutionName(institution) || !isPublicWebAddress(url) ||
      !topics.has(concern) || !replyMethods.has(replyMethod)) return false;
  return !digests.has(institutionDigest(institution));
}

export function createLocalDiagnosisMiddleware(digests) {
  return async (request, response, next) => {
    if (request.url?.split('?')[0] !== localDiagnosisEndpoint) return next();
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.setHeader('Cache-Control', 'no-store');
    const respond = (status) => {
      response.statusCode = status;
      response.end(JSON.stringify({ accepted: status === 200 }));
    };
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      return respond(405);
    }
    if (request.headers['content-type']?.split(';')[0] !== 'application/json') return respond(415);

    try {
      let bytes = 0;
      const chunks = [];
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        bytes += chunk.length;
        if (bytes > 8192) {
          request.resume();
          return respond(413);
        }
        chunks.push(chunk);
      }
      const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      // The prototype returns a status only. No data is stored, queued or forwarded.
      return respond(canAcceptDiagnosis(payload, digests) ? 200 : 422);
    } catch {
      return respond(422);
    }
  };
}
