import type { CalendarEvent } from '../utils/events';

export interface FullCalendarEventClickInfo {
  event: {
    url?: string;
  };
  jsEvent: MouseEvent;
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
    list: string;
  };
  events: CalendarEvent[];
  eventDisplay?: 'auto' | 'block' | 'list-item' | 'background' | 'inverse-background' | 'none';
  eventColor: string;
  eventClick: (info: FullCalendarEventClickInfo) => void;
}

export interface FullCalendarInstance {
  render: () => void;
}

declare global {
  const FullCalendar:
    | {
        Calendar: new (el: HTMLElement, options: FullCalendarOptions) => FullCalendarInstance;
      }
    | undefined;

  interface Window {
    __CALENDAR_EVENTS?: CalendarEvent[];
    openSpotlight?: () => void;
    closeSpotlight?: () => void;
    __filterDropdownDocListeners?: boolean;
    __imageMetaListenerAdded?: boolean;
    __oklabLightboxInit?: boolean;
  }
}
