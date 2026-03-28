const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const IS_PROD   = process.env.NODE_ENV === 'production';
const LEVELS    = { error: 0, warn: 1, info: 2, debug: 3 };

const shouldLog = (level) => LEVELS[level] <= LEVELS[LOG_LEVEL];

const format = (level, message, meta = {}) => {
  if (IS_PROD) return JSON.stringify({ level, message, ...meta, timestamp: new Date().toISOString() });
  const COLORS = { error: '\x1b[31m', warn: '\x1b[33m', info: '\x1b[36m', debug: '\x1b[37m', reset: '\x1b[0m' };
  const c = COLORS[level] || COLORS.reset;
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `${c}[${level.toUpperCase()}]\x1b[0m ${message}${metaStr}`;
};

const logger = {
  error: (msg, meta) => shouldLog('error') && console.error(format('error', msg, meta)),
  warn:  (msg, meta) => shouldLog('warn')  && console.warn(format('warn',  msg, meta)),
  info:  (msg, meta) => shouldLog('info')  && console.log(format('info',   msg, meta)),
  debug: (msg, meta) => shouldLog('debug') && console.log(format('debug',  msg, meta)),
  stream: { write: (msg) => shouldLog('info') && console.log(format('info', msg.trim())) }
};

module.exports = logger;
