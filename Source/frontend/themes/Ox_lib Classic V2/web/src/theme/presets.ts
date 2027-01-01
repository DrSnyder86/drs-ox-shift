export const themeNames = ['redline', 'ironclad', 'heritage', 'classic', 'dispatch', 'workhorse', 'nexus'] as const;

export type OxThemeName = (typeof themeNames)[number];

type ColorTuple = [string, string, string, string, string, string, string, string, string, string];

export interface OxThemePreset {
  label: string;
  primary: ColorTuple;
  dark: ColorTuple;
  headingTransform: 'uppercase' | 'none';
  tileRadius: number;
  utilityTileRadius: number;
  branding: {
    name: string;
    tagline: string;
    logo: string;
  };
  motion: {
    enterDuration: number;
    exitDuration: number;
    enterEase: [number, number, number, number];
    exitEase: [number, number, number, number];
    initialY: number;
    initialScale: number;
    exitY: number;
    exitScale: number;
    modalTransition: 'pop' | 'slide-down' | 'fade';
    notificationEnter: number;
    notificationExit: number;
    notificationOffset: number;
  };
}

export const themePresets: Record<OxThemeName, OxThemePreset> = {
  redline: {
    label: 'Redline',
    primary: [
      '#00d8f7',
      '#8cedff',
      '#52e2ff',
      '#20d8f7',
      '#00c4e1',
      '#00a8c2',
      '#008da4',
      '#006675',
      '#003e49',
      '#001f25',
    ],
    dark: [
      '#f2fdff',
      '#ccebf0',
      '#9abec5',
      '#71939a',
      '#4b686f',
      '#2b4147',
      '#17272c',
      '#0c171b',
      '#071014',
      '#03080a',
    ],
    headingTransform: 'uppercase',
    tileRadius: 7,
    utilityTileRadius: 7,
    branding: {
      name: 'REDLINE',
      tagline: 'PERFORMANCE UI',
      logo: 'branding/themes/redline.png',
    },
    motion: {
      enterDuration: 0.16,
      exitDuration: 0.1,
      enterEase: [0.16, 1, 0.3, 1],
      exitEase: [0.4, 0, 1, 1],
      initialY: 8,
      initialScale: 0.965,
      exitY: -3,
      exitScale: 0.985,
      modalTransition: 'pop',
      notificationEnter: 0.14,
      notificationExit: 0.11,
      notificationOffset: 18,
    },
  },
  ironclad: {
    label: 'Ironclad',
    primary: [
      '#f0a43a',
      '#ffe7b9',
      '#ffd486',
      '#f8bd59',
      '#e9942f',
      '#cc7f23',
      '#9b5d17',
      '#6b3f10',
      '#3d2409',
      '#201204',
    ],
    dark: [
      '#f2f0e8',
      '#d8d5c7',
      '#b5b3a3',
      '#8f9180',
      '#6b705f',
      '#4d5245',
      '#33372f',
      '#22251f',
      '#151712',
      '#090a08',
    ],
    headingTransform: 'uppercase',
    tileRadius: 2,
    utilityTileRadius: 2,
    branding: {
      name: 'IRONCLAD',
      tagline: 'HEAVY SYSTEMS',
      logo: 'branding/themes/ironclad.png',
    },
    motion: {
      enterDuration: 0.12,
      exitDuration: 0.08,
      enterEase: [0.2, 0, 0, 1],
      exitEase: [0.4, 0, 1, 1],
      initialY: -6,
      initialScale: 1,
      exitY: -2,
      exitScale: 1,
      modalTransition: 'slide-down',
      notificationEnter: 0.11,
      notificationExit: 0.09,
      notificationOffset: 12,
    },
  },
  heritage: {
    label: 'Heritage',
    primary: [
      '#cca15f',
      '#f7e9c9',
      '#ecd5a6',
      '#dfbf80',
      '#bd9252',
      '#aa7f43',
      '#825f32',
      '#5b4224',
      '#382918',
      '#1e160d',
    ],
    dark: [
      '#f5ecdc',
      '#d9cdb9',
      '#bcae96',
      '#998a72',
      '#756752',
      '#574a3a',
      '#3d3227',
      '#281f18',
      '#17110d',
      '#090705',
    ],
    headingTransform: 'none',
    tileRadius: 14,
    utilityTileRadius: 12,
    branding: {
      name: 'Heritage',
      tagline: 'Established Interface',
      logo: 'branding/themes/heritage.png',
    },
    motion: {
      enterDuration: 0.26,
      exitDuration: 0.18,
      enterEase: [0.22, 1, 0.36, 1],
      exitEase: [0.32, 0, 0.67, 0],
      initialY: 10,
      initialScale: 0.985,
      exitY: 5,
      exitScale: 0.99,
      modalTransition: 'fade',
      notificationEnter: 0.24,
      notificationExit: 0.18,
      notificationOffset: 10,
    },
  },
  classic: {
    label: 'Classic',
    primary: [
      '#f5f7fb', '#e7e9ed', '#d8dadf', '#c4c7cc', '#a7abb2',
      '#878b93', '#69707a', '#4a4e56', '#36383d', '#232428',
    ],
    dark: [
      '#f8f8f7', '#d9dbe0', '#c4c7cc', '#96999f', '#656871',
      '#45474d', '#36383d', '#232428', '#0d0e10', '#050608',
    ],
    headingTransform: 'none',
    tileRadius: 10,
    utilityTileRadius: 10,
    branding: {
      name: 'Classic',
      tagline: 'Server services',
      logo: 'branding/themes/classic.png',
    },
    motion: {
      enterDuration: 0.15,
      exitDuration: 0.12,
      enterEase: [0.2, 0, 0, 1],
      exitEase: [0.4, 0, 1, 1],
      initialY: 6,
      initialScale: 1,
      exitY: -3,
      exitScale: 1,
      modalTransition: 'fade',
      notificationEnter: 0.2,
      notificationExit: 0.4,
      notificationOffset: 30,
    },
  },
  dispatch: {
    label: 'Dispatch',
    primary: [
      '#69c9ff',
      '#edf9ff',
      '#ccecff',
      '#9fdbff',
      '#69c9ff',
      '#39b2f5',
      '#168dce',
      '#0c6596',
      '#073e5e',
      '#031f31',
    ],
    dark: [
      '#f2f8fc',
      '#d0dde6',
      '#a8bac7',
      '#7e93a3',
      '#596f7f',
      '#3c5262',
      '#263b4b',
      '#172936',
      '#0c1a24',
      '#050d13',
    ],
    headingTransform: 'uppercase',
    tileRadius: 5,
    utilityTileRadius: 3,
    branding: {
      name: 'DISPATCH',
      tagline: 'UNIFIED RESPONSE',
      logo: 'branding/themes/dispatch.png',
    },
    motion: {
      enterDuration: 0.13,
      exitDuration: 0.09,
      enterEase: [0.16, 1, 0.3, 1],
      exitEase: [0.4, 0, 1, 1],
      initialY: -5,
      initialScale: 0.99,
      exitY: -2,
      exitScale: 0.995,
      modalTransition: 'slide-down',
      notificationEnter: 0.12,
      notificationExit: 0.09,
      notificationOffset: 14,
    },
  },
  workhorse: {
    label: 'Workhorse',
    primary: [
      '#3e91bb',
      '#eaf7fc',
      '#cceaf5',
      '#9fd4e8',
      '#68b4d3',
      '#3e91bb',
      '#2d7195',
      '#21546f',
      '#173847',
      '#0c1f28',
    ],
    dark: [
      '#f0eee6',
      '#d6dcdd',
      '#b5c1c5',
      '#91a2aa',
      '#6c8089',
      '#4f626c',
      '#384a54',
      '#293943',
      '#1b282f',
      '#10191e',
    ],
    headingTransform: 'uppercase',
    tileRadius: 8,
    utilityTileRadius: 7,
    branding: {
      name: 'WORKHORSE',
      tagline: 'FLEET & FIELD',
      logo: 'branding/themes/workhorse.png',
    },
    motion: {
      enterDuration: 0.16,
      exitDuration: 0.12,
      enterEase: [0.2, 0.8, 0.2, 1],
      exitEase: [0.4, 0, 0.7, 1],
      initialY: 6,
      initialScale: 1,
      exitY: 2,
      exitScale: 1,
      modalTransition: 'slide-down',
      notificationEnter: 0.16,
      notificationExit: 0.12,
      notificationOffset: 10,
    },
  },
  nexus: {
    label: 'Nexus',
    primary: [
      '#8068ff',
      '#f3f0ff',
      '#ddd7ff',
      '#c4baff',
      '#a492ff',
      '#8068ff',
      '#654bdc',
      '#4c36b5',
      '#33227d',
      '#1a1242',
    ],
    dark: [
      '#f3f4fb',
      '#d9dce8',
      '#b3b8ca',
      '#8d93a8',
      '#676d82',
      '#494e61',
      '#303443',
      '#1d202c',
      '#11131d',
      '#070810',
    ],
    headingTransform: 'none',
    tileRadius: 18,
    utilityTileRadius: 34,
    branding: {
      name: 'NEXUS',
      tagline: 'CONNECTED SYSTEMS',
      logo: 'branding/themes/nexus.png',
    },
    motion: {
      enterDuration: 0.18,
      exitDuration: 0.12,
      enterEase: [0.16, 1, 0.3, 1],
      exitEase: [0.4, 0, 1, 1],
      initialY: 7,
      initialScale: 0.985,
      exitY: 3,
      exitScale: 0.99,
      modalTransition: 'fade',
      notificationEnter: 0.16,
      notificationExit: 0.12,
      notificationOffset: 12,
    },
  },
};

export const activeThemeName = 'classic' as OxThemeName;
export const activeThemePreset = themePresets.classic;
