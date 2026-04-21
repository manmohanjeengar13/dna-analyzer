import winston from 'winston';
import path from 'path';

const { combine, timestamp, printf, colorize, json, errors } = winston.format;

/** Custom log format for development console output. */
const devFormat = combine(
  colorize(),
  timestamp({ format: 'HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp: ts, requestId, userId, stack }) => {
    let line = `${ts} [${level}]`;
    if (requestId) line += ` [req:${requestId}]`;
    if (userId) line += ` [user:${userId}]`;
    line += ` ${message}`;
    if (stack) line += `\n${stack}`;
    return line;
  }),
);

/** JSON format for production log files. */
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json(),
);

const transports: winston.transport[] = [
  new winston.transports.Console({
    format: process.env.NODE_ENV === 'production' ? prodFormat : devFormat,
  }),
  new winston.transports.File({
    filename: path.join('logs', 'error.log'),
    level: 'error',
    format: prodFormat,
  }),
  new winston.transports.File({
    filename: path.join('logs', 'app.log'),
    format: prodFormat,
  }),
];

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  transports,
});
