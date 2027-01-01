export const themeNames = ['redline', 'ironclad', 'heritage', 'modern', 'dispatch', 'workhorse', 'nexus'] as const;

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
  modern: {
    label: 'Modern',
    primary: [
      '#60efb1',
      '#ecfff8',
      '#c8fce8',
      '#9af8d3',
      '#5beab2',
      '#37d99b',
      '#20b879',
      '#15805a',
      '#0c4e38',
      '#06271d',
    ],
    dark: [
      '#f4f7f6',
      '#d8dfdc',
      '#adb7b3',
      '#858f8b',
      '#5e6864',
      '#414946',
      '#2b3230',
      '#1b211f',
      '#111615',
      '#090d0c',
    ],
    headingTransform: 'none',
    tileRadius: 4,
    utilityTileRadius: 34,
    branding: {
      name: 'MODERN',
      tagline: 'PRECISION INTERFACE',
      logo: 'branding/themes/modern.png',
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
      notificationEnter: 0.14,
      notificationExit: 0.12,
      notificationOffset: 10,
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
      '#ffca28', '#fff7db', '#ffedaf', '#ffe17e', '#ffd245',
      '#ffca28', '#e3aa0c', '#af8000', '#74530b', '#39280a',
    ],
    dark: [
      '#f6f4e9', '#dedfd7', '#bfc2b8', '#a2a59c', '#868980',
      '#565953', '#393b37', '#292b27', '#1c1e1b', '#101110',
    ],
    headingTransform: 'none',
    tileRadius: 4,
    utilityTileRadius: 4,
    branding: {
      name: 'WORKHORSE',
      tagline: 'HEAVY EQUIPMENT',
      logo: 'branding/themes/workhorse.png',
    },
    motion: {
      enterDuration: 0.14,
      exitDuration: 0.12,
      enterEase: [0.2, 0.8, 0.2, 1],
      exitEase: [0.4, 0, 0.7, 1],
      initialY: 7,
      initialScale: 1,
      exitY: 2,
      exitScale: 1,
      modalTransition: 'fade',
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

export const activeThemeName = 'workhorse' as OxThemeName;
export const activeThemePreset = themePresets.workhorse;
