import { IqujiIcon } from "@iquji-community/web-icons";
import {
  type ReactNode,
  type KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { classNames } from "../utils.js";

export type IqujiCalendarProps = {
  value?: string | null | undefined;
  defaultValue?: string | null | undefined;
  onChange?: ((date: string) => void) | undefined;
  onClear?: (() => void) | undefined;
  min?: string | undefined;
  max?: string | undefined;
  disabledDate?: ((date: Date) => boolean) | undefined;
  clearable?: boolean | undefined;
  showToday?: boolean | undefined;
  className?: string | undefined;
  locale?: string | undefined;
  footer?: ReactNode | undefined;
};

export type IqujiCalendarDay = {
  date: Date;
  dateString: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isDisabled: boolean;
};

const pad2 = (n: number): string => (n < 10 ? `0${n}` : `${n}`);

export function formatIqujiCalendarDate(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, "0")}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseIqujiCalendarDate(str?: string | null): Date | null {
  if (!str) return null;
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/u.exec(str.trim());
  if (!match) return null;
  const year = Number.parseInt(match[1] ?? "", 10);
  const month = Number.parseInt(match[2] ?? "", 10) - 1;
  const day = Number.parseInt(match[3] ?? "", 10);
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

const WEEKDAY_NAMES_ZH = ["日", "一", "二", "三", "四", "五", "六"] as const;
const WEEKDAY_NAMES_EN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

export function IqujiCalendar({
  className,
  clearable = true,
  defaultValue,
  disabledDate,
  footer,
  locale = "zh-CN",
  max,
  min,
  onChange,
  onClear,
  showToday = true,
  value,
}: IqujiCalendarProps) {
  const isZh = locale.startsWith("zh");
  const weekdays = isZh ? WEEKDAY_NAMES_ZH : WEEKDAY_NAMES_EN;

  const [internal, setInternal] = useState(defaultValue);
  const selected = parseIqujiCalendarDate(
    value === undefined ? internal : value,
  );
  const selectedDateString = selected
    ? formatIqujiCalendarDate(selected)
    : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayString = formatIqujiCalendarDate(today);
  const earliest = parseIqujiCalendarDate(min);
  const latest = parseIqujiCalendarDate(max);
  const [cursor, setCursor] = useState(
    () =>
      selected ??
      (earliest && today < earliest
        ? earliest
        : latest && today > latest
          ? latest
          : today),
  );
  const viewYear = cursor.getFullYear();
  const viewMonth = cursor.getMonth();
  const table = useRef<HTMLTableElement>(null);
  const pendingFocus = useRef(false);

  useEffect(() => {
    const next = parseIqujiCalendarDate(value);
    if (next) setCursor(next);
  }, [value]);
  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    table.current
      ?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
      ?.focus();
  }, [cursor]);

  function unavailable(date: Date) {
    return Boolean(
      (earliest && date < earliest) ||
        (latest && date > latest) ||
        disabledDate?.(date),
    );
  }

  const start = new Date(cursor);
  start.setDate(1);
  start.setDate(1 - start.getDay());
  const calendarDays = Array.from(
    { length: 42 },
    (_, index): IqujiCalendarDay => {
      const date = new Date(start);
      date.setDate(date.getDate() + index);
      const dateString = formatIqujiCalendarDate(date);
      return {
        date,
        dateString,
        dayNumber: date.getDate(),
        isCurrentMonth: date.getMonth() === viewMonth,
        isToday: dateString === todayString,
        isSelected: dateString === selectedDateString,
        isDisabled: unavailable(date),
      };
    },
  );
  const tabStop =
    calendarDays.find(
      (day) =>
        !day.isDisabled && day.dateString === formatIqujiCalendarDate(cursor),
    ) ??
    calendarDays.find((day) => day.isCurrentMonth && !day.isDisabled) ??
    calendarDays.find((day) => !day.isDisabled);

  function moveMonth(months: number, from = cursor) {
    const next = new Date(from);
    next.setMonth(from.getMonth() + months + 1, 0);
    next.setDate(Math.min(next.getDate(), from.getDate()));
    return next;
  }

  function moveDay(event: KeyboardEvent<HTMLButtonElement>, date: Date) {
    const delta: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -date.getDay(),
      End: 6 - date.getDay(),
    };
    const shift = delta[event.key];
    const next = new Date(date);
    if (shift !== undefined) {
      next.setDate(date.getDate() + shift);
      const direction =
        event.key === "Home" ? 1 : event.key === "End" ? -1 : Math.sign(shift);
      for (let i = 0; i < 42 && unavailable(next); i++)
        next.setDate(next.getDate() + direction);
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      next.setTime(
        moveMonth(
          (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1),
          date,
        ).getTime(),
      );
    } else return;
    event.preventDefault();
    if (unavailable(next)) return;
    pendingFocus.current = true;
    setCursor(next);
  }

  function select(date: Date, focusDay = false) {
    if (unavailable(date)) return;
    const next = formatIqujiCalendarDate(date);
    if (value === undefined) setInternal(next);
    pendingFocus.current = focusDay;
    setCursor(new Date(date));
    onChange?.(next);
  }

  function handleClear() {
    if (value === undefined) setInternal(null);
    onClear?.();
  }

  const titleText = isZh
    ? `${viewYear} 年 ${viewMonth + 1} 月`
    : new Intl.DateTimeFormat(locale, {
        month: "short",
        year: "numeric",
      }).format(cursor);
  const calendarWeeks = Array.from(
    { length: Math.ceil(calendarDays.length / 7) },
    (_, index) => calendarDays.slice(index * 7, index * 7 + 7),
  );

  return (
    <section
      aria-label={titleText}
      className={classNames("iquji-calendar", className)}
    >
      <div className="iquji-calendar__header">
        <div className="iquji-calendar__nav">
          <button
            aria-label={isZh ? "上一年" : "Previous year"}
            className="iquji-calendar__nav-btn"
            onClick={() => setCursor(moveMonth(-12))}
            type="button"
          >
            <IqujiIcon decorative name="chevrons-left" size={14} />
          </button>
          <button
            aria-label={isZh ? "上一月" : "Previous month"}
            className="iquji-calendar__nav-btn"
            onClick={() => setCursor(moveMonth(-1))}
            type="button"
          >
            <IqujiIcon decorative name="chevron-left" size={14} />
          </button>
        </div>
        <span aria-live="polite" className="iquji-calendar__title">
          {titleText}
        </span>
        <div className="iquji-calendar__nav">
          <button
            aria-label={isZh ? "下一月" : "Next month"}
            className="iquji-calendar__nav-btn"
            onClick={() => setCursor(moveMonth(1))}
            type="button"
          >
            <IqujiIcon decorative name="chevron-right" size={14} />
          </button>
          <button
            aria-label={isZh ? "下一年" : "Next year"}
            className="iquji-calendar__nav-btn"
            onClick={() => setCursor(moveMonth(12))}
            type="button"
          >
            <IqujiIcon decorative name="chevrons-right" size={14} />
          </button>
        </div>
      </div>

      <table
        aria-label={isZh ? "日期" : "Dates"}
        className="iquji-calendar__table"
        ref={table}
      >
        <thead>
          <tr className="iquji-calendar__weekdays">
            {weekdays.map((name) => (
              <th className="iquji-calendar__weekday" key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="iquji-calendar__body">
          {calendarWeeks.map((week) => (
            <tr className="iquji-calendar__grid" key={week[0]?.dateString}>
              {week.map((day) => {
                const names = classNames(
                  "iquji-calendar__cell",
                  !day.isCurrentMonth
                    ? "iquji-calendar__cell--outside"
                    : undefined,
                  day.isToday ? "iquji-calendar__cell--today" : undefined,
                  day.isSelected ? "iquji-calendar__cell--selected" : undefined,
                  day.isDisabled ? "iquji-calendar__cell--disabled" : undefined,
                );
                return (
                  <td className="iquji-calendar__day" key={day.dateString}>
                    <button
                      aria-label={day.dateString}
                      aria-pressed={day.isSelected}
                      className={names}
                      disabled={day.isDisabled}
                      onClick={() => select(day.date, true)}
                      onKeyDown={(event) => moveDay(event, day.date)}
                      tabIndex={day === tabStop ? 0 : -1}
                      type="button"
                    >
                      {day.dayNumber}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {(showToday || (clearable && selectedDateString) || footer) && (
        <div className="iquji-calendar__footer">
          {showToday && (
            <button
              className="iquji-calendar__footer-btn"
              disabled={unavailable(today)}
              onClick={() => select(today)}
              type="button"
            >
              {isZh ? "今天" : "Today"}
            </button>
          )}
          {clearable && Boolean(selectedDateString) && (
            <button
              className="iquji-calendar__footer-btn iquji-calendar__footer-btn--clear"
              onClick={handleClear}
              type="button"
            >
              {isZh ? "清除" : "Clear"}
            </button>
          )}
          {footer}
        </div>
      )}
    </section>
  );
}
