const minute = 60_000;
const day = 24 * 60 * minute;

// CalendarTime рассчитывает доступность каждого часа и каждой минуты подряд.
let cachedFormatter: { timeZone: string; formatter: Intl.DateTimeFormat } | undefined;

function getOffset(timestamp: number, timeZone: string): number {
  if (Number.isNaN(timestamp)) {
    return NaN;
  }

  // Старые версии Intl принимают только имена часовых поясов IANA.
  const offset = /^(?:UTC|GMT)?([+-])(\d{2})(?::?(\d{2}))?$/.exec(timeZone);
  if (offset) {
    return (
      (offset[1] === '-' ? -1 : 1) * (Number(offset[2]) * 60 + Number(offset[3] ?? 0)) * minute
    );
  }

  if (cachedFormatter?.timeZone !== timeZone) {
    try {
      cachedFormatter = {
        timeZone,
        formatter: new Intl.DateTimeFormat('en-GB', {
          timeZone,
          year: 'numeric',
          month: 'numeric',
          day: 'numeric',
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric',
          hourCycle: 'h23',
        }),
      };
    } catch (error) {
      if (error instanceof RangeError) {
        return NaN;
      }
      throw error;
    }
  }
  const parts: Record<string, number> = {};
  for (const { type, value } of cachedFormatter.formatter.formatToParts(timestamp)) {
    parts[type] = Number(value);
  }
  const local = new Date(timestamp);
  local.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  local.setUTCHours(parts.hour, parts.minute, parts.second);
  return local.getTime() - timestamp;
}

// Для сравнения дат и передачи в Calendar сохраняем исходный момент времени.
// Локальные геттеры нужны для отображения полей в выбранном часовом поясе.
export class TimeZoneDate extends Date {
  private readonly local: Date;

  constructor(date: Date, timeZone: string) {
    const timestamp = date.getTime();
    const offset = getOffset(timestamp, timeZone);
    super(Number.isNaN(offset) ? NaN : timestamp);
    this.local = new Date(timestamp + offset);
  }

  getFullYear() {
    return this.local.getUTCFullYear();
  }

  getMonth() {
    return this.local.getUTCMonth();
  }

  getDate() {
    return this.local.getUTCDate();
  }

  getDay() {
    return this.local.getUTCDay();
  }

  getHours() {
    return this.local.getUTCHours();
  }

  getMinutes() {
    return this.local.getUTCMinutes();
  }

  getSeconds() {
    return this.local.getUTCSeconds();
  }

  getTimezoneOffset() {
    return (this.getTime() - this.local.getTime()) / minute;
  }
}

export function fromWallTime(wallTime: number, timeZone: string): Date {
  // При повторе часа выбираем первое вхождение, при пропуске сдвигаем
  // время вперёд на величину перехода, как конструктор Date.
  const before = getOffset(wallTime - day, timeZone);
  const candidate = wallTime - before;
  const actual = getOffset(candidate, timeZone);
  if (actual === before) {
    return new Date(candidate);
  }
  const adjusted = wallTime - actual;
  return new Date(getOffset(adjusted, timeZone) === actual ? adjusted : candidate);
}
