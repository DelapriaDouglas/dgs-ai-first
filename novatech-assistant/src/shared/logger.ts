type LogLevel = "info" | "warn" | "error";

type LogContext = unknown;

interface LogEntry {
	level: LogLevel;
	message: string;
	context: unknown;
	timestamp: string;
}

const REDACTED_KEYS = new Set([
	"email",
	"attendantemail",
	"attendant_email",
	"name",
	"fullname",
	"nome"
]);

function sanitizeValue(value: unknown): unknown {
	if (Array.isArray(value)) {
		return value.map((item) => sanitizeValue(item));
	}

	if (value && typeof value === "object") {
		const source = value as Record<string, unknown>;
		const target: Record<string, unknown> = {};

		for (const [key, nestedValue] of Object.entries(source)) {
			if (REDACTED_KEYS.has(key.toLowerCase())) {
				target[key] = "[REDACTED]";
			} else {
				target[key] = sanitizeValue(nestedValue);
			}
		}

		return target;
	}

	return value;
}

function writeLog(level: LogLevel, message: string, context?: LogContext): void {
	const payload: LogEntry = {
		level,
		message,
		context: sanitizeValue(context ?? {}),
		timestamp: new Date().toISOString()
	};

	logBuffer.push(payload);
}

const logBuffer: LogEntry[] = [];

export function getLogBufferSnapshot(): LogEntry[] {
	return [...logBuffer];
}

export function clearLogBuffer(): void {
	logBuffer.length = 0;
}

export const logger = {
	info(message: string, context?: LogContext): void {
		writeLog("info", message, context);
	},

	warn(message: string, context?: LogContext): void {
		writeLog("warn", message, context);
	},

	error(message: string, context?: LogContext): void {
		writeLog("error", message, context);
	}
};

