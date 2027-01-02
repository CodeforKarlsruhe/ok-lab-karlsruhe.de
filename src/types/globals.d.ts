import type { CalendarEvent } from '../utils/events';

export interface FullCalendarEventClickInfo {
  el: HTMLElement;
  event: {
    url?: string;
    start?: Date | null;
    extendedProps?: {
      eventId?: string;
      viewScope?: 'month-list' | 'week';
    };
  };
  jsEvent: MouseEvent;
}

export interface FullCalendarDatesSetInfo {
  start: Date;
  end: Date;
  startStr: string;
  endStr: string;
  view: {
    type: string;
  };
}

export interface FullCalendarOptions {
  initialView: string;
  locale: string;
  headerToolbar: {
    left: string;
    center: string;
    right: string;
  };
  buttonText: {
    today: string;
    month: string;
    week: string;
    listYear?: string;
    list?: string;
  };
  slotMinTime?: string;
  slotMaxTime?: string;
  contentHeight?: number | 'auto';
  events: CalendarEvent[];
  eventDisplay?: 'auto' | 'block' | 'list-item' | 'background' | 'inverse-background' | 'none';
  eventColor: string;
  eventClick: (info: FullCalendarEventClickInfo) => void;
  datesSet?: (info: FullCalendarDatesSetInfo) => void;
}

export interface FullCalendarInstance {
  render: () => void;
  setOption: (name: string, value: unknown) => void;
  gotoDate: (date: string | Date) => void;
  changeView: (viewName: string) => void;
  updateSize: () => void;
  view: {
    type: string;
    activeStart: Date;
    activeEnd: Date;
  };
}

declare global {
  const FullCalendar:
    | {
        Calendar: new (el: HTMLElement, options: FullCalendarOptions) => FullCalendarInstance;
      }
    | undefined;

  interface Window {
    __CALENDAR_EVENTS?: CalendarEvent[];
    __EVENTS_VISIBLE_IDS?: string[] | null;
    openSpotlight?: () => void;
    closeSpotlight?: () => void;
    __filterDropdownDocListeners?: boolean;
    __imageMetaListenerAdded?: boolean;
    __oklabLightboxInit?: boolean;
  }
}
