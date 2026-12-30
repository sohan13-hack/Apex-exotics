export interface CarHotspot {
  id: 'headlights' | 'bonnet' | 'engine' | 'doors' | 'wheels' | 'cockpit';
  title: string;
  iconName: string;
  coordinates: { x: number; y: number }; // percentage from top-left
  isVisibleInPhoto: boolean; // Requirement 5: if false, shown as button below photo
  summary: string;
  details: {
    heading: string;
    description: string;
    specs: { label: string; value: string }[];
    materials?: string[];
  };
}

export interface Hotspot3DAnchor {
  position: [number, number, number];
  normal?: [number, number, number];
  cameraEye?: [number, number, number];
  cameraTarget?: [number, number, number];
}

export interface CarModel3D {
  provider: 'sketchfab';
  sketchfabUid: string;
  title: string;
  author: string;
  authorUrl: string;
  modelUrl: string;
  license: string;
  faceCountLabel: string;
  previewImageUrl?: string;
  upAxis: 'y' | 'z';
  cameraDefault: {
    eye: [number, number, number];
    target: [number, number, number];
  };
  minDistance: number;
  maxDistance: number;
  minElevation: number;
  anchors: Partial<Record<CarHotspot['id'], Hotspot3DAnchor>>;
}

export interface CarData {
  id: string;
  name: string;
  brand: string;
  tagline: string;
  year: number;
  price: string;
  topSpeed: string;
  acceleration: string;
  engine: string;
  power: string;
  weight: string;
  drivetrain: string;
  history: string;
  funFacts: string[];
  photo: {
    url: string;
    photographer: string;
    license: string;
    sourceUrl: string;
  };
  model3D?: CarModel3D;
  themeBackground: string;
  soundProfile: {
    baseFreq: number;
    maxFreq: number;
    harmonics: number;
    type: 'v6' | 'v8' | 'v12' | 'w16' | 'flat6' | 'flat-v8';
  };
  hotspots: CarHotspot[];
}

export const CARS: CarData[] = [
  {
    id: 'ferrari-sf90-stradale',
    name: 'Ferrari SF90 Stradale',
    brand: 'Ferrari',
    tagline: 'The Pinnacle of Hybrid Track Technology',
    year: 2022,
    price: '$524,814',
    topSpeed: '340 km/h (211 mph)',
    acceleration: '0-100 km/h in 2.5s',
    engine: '4.0L Twin-Turbo V8 + 3 Electric Motors',
    power: '1,000 PS (986 hp)',
    weight: '1,570 kg (Dry weight)',
    drivetrain: 'AWD, 8-Speed Dual-Clutch F1',
    history: 'Ferrari\'s first-ever plug-in hybrid series production supercar, combining F1-derived kinetic energy recovery with twin-turbo V8 fury.',
    funFacts: [
      'Can cover up to 25 km on pure electric front-wheel drive.',
      'Generates 390 kg of downforce at 250 km/h via active rear gurney.',
      'Features a steering wheel with haptic touch controls and curved 16-inch digital cockpit.'
    ],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/2022_Ferrari_SF90_Stradale,_red_-_front_left.jpg?width=1920',
      photographer: 'Alexander Migl',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:2022_Ferrari_SF90_Stradale,_red_-_front_left.jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: 'b98147fea0da42d29a2e41a4aba0fc20',
      title: '2020 Ferrari SF90 Stradale',
      author: 'Ddiaz Design',
      authorUrl: 'https://sketchfab.com/ddiaz-design',
      modelUrl: 'https://sketchfab.com/3d-models/2020-ferrari-sf90-stradale-b98147fea0da42d29a2e41a4aba0fc20',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '238k faces • 30 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/b98147fea0da42d29a2e41a4aba0fc20/thumbnails/abd7456d813046888f4e04b5b6a57281/f82b7195d1b54950b612a7a5698cdcb7.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.4, 1.35, 3.8],
        target: [0, 0.55, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.72, 0.62, 1.98], normal: [-0.45, 0.2, 0.87] },
        bonnet: { position: [0, 0.78, 1.5], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.25, 1.06, 0.3], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.95, 0.64, 0.05], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.94, 0.35, 1.32], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.88, -1.12], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-red-950 via-neutral-950 to-black',
    soundProfile: { baseFreq: 120, maxFreq: 680, harmonics: 4, type: 'v8' },
    hotspots: [
      {
        id: 'headlights',
        title: 'LED Headlights & Aero Ducts',
        iconName: 'Sun',
        coordinates: { x: 28.5, y: 63.0 },
        isVisibleInPhoto: true,
        summary: 'Matrix LED headlamps with integrated brake cooling channels.',
        details: {
          heading: 'Advanced Illumination & Aerodynamics',
          description: 'The ultra-slim LED headlights integrate active matrix bending and channel high-velocity air directly into the front wheel arches.',
          specs: [{ label: 'Technology', value: 'Matrix LED' }]
        }
      },
      {
        id: 'bonnet',
        title: 'Front Bonnet & S-Duct',
        iconName: 'Maximize2',
        coordinates: { x: 21.0, y: 56.0 },
        isVisibleInPhoto: true,
        summary: 'Front luggage compartment and aerodynamic S-duct exhaust.',
        details: {
          heading: 'Front Aerodynamic S-Duct',
          description: 'Air entering the front bumper is routed through an S-duct over the bonnet to generate front downforce without aerodynamic drag.',
          specs: [{ label: 'Luggage Capacity', value: '74 Liters' }]
        }
      },
      {
        id: 'engine',
        title: 'Twin-Turbo V8 + Tri-Motor Hybrid',
        iconName: 'Cpu',
        coordinates: { x: 80.0, y: 40.0 },
        isVisibleInPhoto: false,
        summary: '1,000 PS total output fusing internal combustion with electric torque.',
        details: {
          heading: 'F1-Derived Powertrain Architecture',
          description: 'The 4.0L twin-turbo V8 is paired with three electric motors.',
          specs: [{ label: 'Max Power', value: '1,000 PS' }]
        }
      },
      {
        id: 'doors',
        title: 'Dihedral Doors & Carbon Cockpit',
        iconName: 'DoorClosed',
        coordinates: { x: 62.0, y: 58.0 },
        isVisibleInPhoto: true,
        summary: 'Lightweight carbon-fiber tub with precision aerodynamic ingress.',
        details: {
          heading: 'Carbon Monocoque',
          description: 'Driver-centric carbon tub with racing seats.',
          specs: [{ label: 'Material', value: 'Carbon Fiber' }]
        }
      },
      {
        id: 'wheels',
        title: 'Front Wheel & Carbon-Ceramic Brakes',
        iconName: 'Disc',
        coordinates: { x: 50.5, y: 68.5 },
        isVisibleInPhoto: true,
        summary: 'Michelin Pilot Sport Cup 2 with carbon-ceramic rotors.',
        details: {
          heading: 'Unsprung Mass Reduction',
          description: 'Lightweight carbon wheels and carbon-ceramic brakes.',
          specs: [{ label: 'Front Tyre', value: '255/35 ZR20' }]
        }
      },
      {
        id: 'cockpit',
        title: 'F1 Digital HUD & Manettino',
        iconName: 'Gauge',
        coordinates: { x: 50.0, y: 41.0 },
        isVisibleInPhoto: true,
        summary: 'Eyes on the road, hands on the wheel with full haptic telemetry.',
        details: {
          heading: 'Advanced Driver Interface',
          description: '16-inch curved HD display and haptic steering controls.',
          specs: [{ label: 'Display', value: '16-inch Curved TFT' }]
        }
      }
    ]
  },
  {
    id: 'ferrari-296-gtb',
    name: 'Ferrari 296 GTB',
    brand: 'Ferrari',
    tagline: 'Define Fun. The 120° V6 Masterpiece',
    year: 2022,
    price: '$342,205',
    topSpeed: '330 km/h (205 mph)',
    acceleration: '0-100 km/h in 2.9s',
    engine: '3.0L Twin-Turbo 120° V6 + Electric Motor',
    power: '830 PS (819 hp)',
    weight: '1,470 kg (Dry weight)',
    drivetrain: 'RWD, 8-Speed Dual-Clutch',
    history: 'Referred to by engineers as the "piccolo V12", the 296 GTB introduces a revolutionary 120-degree V6 architecture with turbos mounted inside the "V".',
    funFacts: [
      'The 120° V6 layout allows turbos to sit inside the V, creating an extremely compact and low center of gravity.',
      'Achieves an astonishing specific output of 221 hp per liter from the internal combustion engine alone.'
    ],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/2022_Ferrari_296_GTB_1.jpg?width=1920',
      photographer: 'Alexander Migl',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:2022_Ferrari_296_GTB_1.jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: '269f4fd01b584dd38f7e512de60c4645',
      title: '2022 Ferrari 296 GTB',
      author: 'Ddiaz Design',
      authorUrl: 'https://sketchfab.com/ddiaz-design',
      modelUrl: 'https://sketchfab.com/3d-models/2022-ferrari-296-gtb-269f4fd01b584dd38f7e512de60c4645',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '251k faces • 31 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/269f4fd01b584dd38f7e512de60c4645/thumbnails/a8ac023958c34e5da2ec466b274291ed/23a672efa9f24ba3afa85880f0f7b622.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.35, 1.32, 3.7],
        target: [0, 0.54, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.7, 0.62, 1.92], normal: [-0.45, 0.2, 0.87] },
        bonnet: { position: [0, 0.76, 1.48], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.24, 1.04, 0.28], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.92, 0.62, 0.04], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.92, 0.34, 1.28], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.86, -1.06], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-amber-950 via-neutral-950 to-black',
    soundProfile: { baseFreq: 140, maxFreq: 850, harmonics: 6, type: 'v6' },
    hotspots: [
      {
        id: 'headlights',
        title: 'LED Headlamps',
        iconName: 'Sun',
        coordinates: { x: 52, y: 57 },
        isVisibleInPhoto: true,
        summary: 'Tear-drop LED headlamps with integrated brake cooling inlets.',
        details: { heading: 'Illumination', description: 'Advanced aerodynamics integrated into headlight housing.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'Front Bonnet',
        iconName: 'Maximize2',
        coordinates: { x: 69, y: 45 },
        isVisibleInPhoto: true,
        summary: 'Sculpted front lid with aerodynamic channels.',
        details: { heading: 'Bonnet', description: 'Fluid aerodynamic surfacing.', specs: [{ label: 'Material', value: 'Aluminum' }] }
      },
      {
        id: 'engine',
        title: '120° V6 Turbo + MGU-K',
        iconName: 'Cpu',
        coordinates: { x: 20, y: 30 },
        isVisibleInPhoto: false,
        summary: 'High-revving 8500 RPM turbo V6 with electric assist.',
        details: { heading: 'Hot-V V6', description: 'Turbos positioned inside the V-angle.', specs: [{ label: 'RPM', value: '8,500' }] }
      },
      {
        id: 'doors',
        title: 'Berlinetta Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 22, y: 43 },
        isVisibleInPhoto: true,
        summary: 'Sleek door panels with airflow integration.',
        details: { heading: 'Doors', description: 'Integrated air channels routing cooling.', specs: [{ label: 'Material', value: 'Aluminum' }] }
      },
      {
        id: 'wheels',
        title: 'Front Wheel & CCM Brakes',
        iconName: 'Disc',
        coordinates: { x: 34, y: 62 },
        isVisibleInPhoto: true,
        summary: 'Lightweight forged wheels with carbon-ceramic rotors.',
        details: { heading: 'Brakes', description: 'Brake-by-wire actuation.', specs: [{ label: 'Front', value: '245/35 ZR20' }] }
      },
      {
        id: 'cockpit',
        title: 'Digital Cockpit Interface',
        iconName: 'Gauge',
        coordinates: { x: 52, y: 24 },
        isVisibleInPhoto: true,
        summary: 'Fully digital human-machine interface.',
        details: { heading: 'HMI', description: 'All-digital driver display.', specs: [{ label: 'Type', value: 'Digital' }] }
      }
    ]
  },
  {
    id: 'lamborghini-revuelto',
    name: 'Lamborghini Revuelto',
    brand: 'Lamborghini',
    tagline: 'From Now On. The V12 Hybrid Apex',
    year: 2024,
    price: '$604,363',
    topSpeed: '350 km/h (217 mph)',
    acceleration: '0-100 km/h in 2.5s',
    engine: '6.5L Naturally Aspirated V12 + 3 Electric Motors',
    power: '1,015 PS (1,001 hp)',
    weight: '1,772 kg (Dry weight)',
    drivetrain: 'AWD, 8-Speed Transverse Dual-Clutch',
    history: 'The monumental plug-in hybrid successor to the Aventador, retaining the iconic screaming V12.',
    funFacts: ['Features Lamborghini’s first aeronautics-inspired "Monofuselage" carbon fiber chassis.'],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/2024_Lamborghini_Revuelto_8.jpg?width=1920',
      photographer: 'Alexander Migl',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:2024_Lamborghini_Revuelto_8.jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: '9128ccf717f641b9bcdaa5f06a613f01',
      title: '2024 Lamborghini Revuelto',
      author: 'Ddiaz Design',
      authorUrl: 'https://sketchfab.com/ddiaz-design',
      modelUrl: 'https://sketchfab.com/3d-models/2024-lamborghini-revuelto-9128ccf717f641b9bcdaa5f06a613f01',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '280k faces • 33 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/9128ccf717f641b9bcdaa5f06a613f01/thumbnails/91c385eaf3b741c8ab134b9fe5d54a5a/98c7da8939e04473acf59a06ece5e82c.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.5, 1.32, 3.85],
        target: [0, 0.54, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.74, 0.58, 2.04], normal: [-0.45, 0.2, 0.87] },
        bonnet: { position: [0, 0.72, 1.56], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.25, 1.01, 0.3], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.98, 0.61, 0.08], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.97, 0.35, 1.36], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.84, -1.16], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-orange-950 via-neutral-950 to-black',
    soundProfile: { baseFreq: 150, maxFreq: 950, harmonics: 8, type: 'v12' },
    hotspots: [
      {
        id: 'headlights',
        title: 'Y-Shape LED Headlights',
        iconName: 'Sun',
        coordinates: { x: 56, y: 52 },
        isVisibleInPhoto: true,
        summary: 'Signature Y-shaped LED DRLs and headlamps.',
        details: { heading: 'Headlights', description: 'Iconic Lamborghini Y signature.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'Front Bonnet',
        iconName: 'Maximize2',
        coordinates: { x: 32, y: 50 },
        isVisibleInPhoto: true,
        summary: 'Aerodynamic front bonnet with splitter.',
        details: { heading: 'Bonnet', description: 'Sharp creases channeling airflow.', specs: [{ label: 'Material', value: 'Carbon Fiber' }] }
      },
      {
        id: 'engine',
        title: '6.5L V12 Engine + Tri-Motor',
        iconName: 'Cpu',
        coordinates: { x: 80, y: 35 },
        isVisibleInPhoto: false,
        summary: 'High-revving V12 screaming to 9,500 RPM.',
        details: { heading: 'V12 Engine', description: 'Redline at 9,500 RPM.', specs: [{ label: 'Power', value: '825 hp' }] }
      },
      {
        id: 'doors',
        title: 'Iconic Scissor Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 80, y: 52 },
        isVisibleInPhoto: true,
        summary: 'Signature vertical-opening scissor doors.',
        details: { heading: 'Doors', description: 'Opening upward into monofuselage.', specs: [{ label: 'Type', value: 'Scissor' }] }
      },
      {
        id: 'wheels',
        title: 'Center-Lock Front Wheel',
        iconName: 'Disc',
        coordinates: { x: 72, y: 62 },
        isVisibleInPhoto: true,
        summary: 'Center lock wheel with carbon-ceramic brakes.',
        details: { heading: 'Brakes', description: '10-piston calipers.', specs: [{ label: 'Front', value: '265/35 R20' }] }
      },
      {
        id: 'cockpit',
        title: 'Y-Themed Cockpit',
        iconName: 'Gauge',
        coordinates: { x: 59, y: 30 },
        isVisibleInPhoto: true,
        summary: 'Triple display fighter-jet cockpit.',
        details: { heading: 'Cockpit', description: '12.3-inch instrument cluster.', specs: [{ label: 'Displays', value: '3 screens' }] }
      }
    ]
  },
  {
    id: 'lamborghini-temerario',
    name: 'Lamborghini Temerario',
    brand: 'Lamborghini',
    tagline: 'Hear the 10,000 RPM V8 Scream',
    year: 2025,
    price: 'Not officially published',
    topSpeed: '343 km/h (213 mph)',
    acceleration: '0-100 km/h in 2.7s',
    engine: '4.0L Twin-Turbo V8 Hybrid (10k RPM)',
    power: '920 PS (907 hp)',
    weight: '1,690 kg (Dry weight)',
    drivetrain: 'AWD, 8-Speed Dual-Clutch',
    history: 'The Huracán successor featuring a bespoke twin-turbo flat-plane crank V8.',
    funFacts: ['The only production twin-turbo V8 in the world that revs to 10,000 RPM.'],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lamborghini_Temerario_IMG_5361.jpg?width=1920',
      photographer: 'SuperCar Roadster',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Temerario_IMG_5361.jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: '223504eacee54eaf9169cc60db1c0a70',
      title: '2025 Lamborghini Temerario',
      author: 'Ddiaz Design',
      authorUrl: 'https://sketchfab.com/ddiaz-design',
      modelUrl: 'https://sketchfab.com/3d-models/2025-lamborghini-temerario-223504eacee54eaf9169cc60db1c0a70',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '383k faces • 32 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/223504eacee54eaf9169cc60db1c0a70/thumbnails/9a2b05a80a4e4e97b08f9af80d8c0388/9c70a669edde4634a9c6fd2d1e64cc4a.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.4, 1.32, 3.75],
        target: [0, 0.54, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.73, 0.58, 1.98], normal: [-0.45, 0.2, 0.87] },
        bonnet: { position: [0, 0.72, 1.5], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.24, 1.02, 0.28], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.95, 0.62, 0.06], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.95, 0.34, 1.32], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.85, -1.12], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-yellow-950 via-neutral-950 to-black',
    soundProfile: { baseFreq: 130, maxFreq: 900, harmonics: 6, type: 'v8' },
    hotspots: [
      {
        id: 'headlights',
        title: 'Hexagonal LED Headlights',
        iconName: 'Sun',
        coordinates: { x: 35, y: 52 },
        isVisibleInPhoto: true,
        summary: 'Distinctive hexagonal daytime running lights.',
        details: { heading: 'Headlights', description: 'Hexagonal DRL signature.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'Front Bonnet',
        iconName: 'Maximize2',
        coordinates: { x: 24, y: 45 },
        isVisibleInPhoto: true,
        summary: 'Aerodynamic front bonnet design.',
        details: { heading: 'Bonnet', description: 'Channeling airflow to radiators.', specs: [{ label: 'Material', value: 'Composite' }] }
      },
      {
        id: 'engine',
        title: '10,000 RPM Flat-Plane V8',
        iconName: 'Cpu',
        coordinates: { x: 80, y: 35 },
        isVisibleInPhoto: false,
        summary: 'Twin-turbo V8 with electric torque fill.',
        details: { heading: 'Engine', description: '10,000 RPM redline.', specs: [{ label: 'RPM', value: '10,000' }] }
      },
      {
        id: 'doors',
        title: 'Hexagonal Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 69, y: 55 },
        isVisibleInPhoto: true,
        summary: 'Aerodynamic door splitters.',
        details: { heading: 'Doors', description: 'Air channels to side radiators.', specs: [{ label: 'Type', value: 'Standard' }] }
      },
      {
        id: 'wheels',
        title: 'Front Wheels & Brakes',
        iconName: 'Disc',
        coordinates: { x: 60, y: 68 },
        isVisibleInPhoto: true,
        summary: 'Carbon-ceramic braking system.',
        details: { heading: 'Brakes', description: 'Ventilated carbon-ceramic discs.', specs: [{ label: 'Rotors', value: '410mm' }] }
      },
      {
        id: 'cockpit',
        title: 'Digital Pilot HUD',
        iconName: 'Gauge',
        coordinates: { x: 42, y: 27 },
        isVisibleInPhoto: true,
        summary: 'Immersive cockpit with telemetry.',
        details: { heading: 'Cockpit', description: 'Triple display layout.', specs: [{ label: 'Screens', value: '3' }] }
      }
    ]
  },
  {
    id: 'mclaren-750s',
    name: 'McLaren 750S',
    brand: 'McLaren',
    tagline: 'Lightweight Benchmark. 740 HP of Pure Agility',
    year: 2023,
    price: '$324,000',
    topSpeed: '332 km/h (206 mph)',
    acceleration: '0-100 km/h in 2.8s',
    engine: '4.0L Twin-Turbocharged M840T V8',
    power: '750 PS (740 hp)',
    weight: '1,277 kg (Dry weight - lightest in class)',
    drivetrain: 'RWD, 7-Speed Seamless Shift Gearbox (SSG)',
    history: 'The lightest and most powerful series-production McLaren in history.',
    funFacts: ['Weighs a staggering 193 kg less than its closest competitor in dry weight.'],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/2023_McLaren_750S_Yellow.jpg?width=1920',
      photographer: 'Alexandre Prevot',
      license: 'CC BY 2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:2023_McLaren_750S_Yellow.jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: 'd9c90e0bb53c450f88544559640143e0',
      title: 'McLaren 750S',
      author: 'geyges',
      authorUrl: 'https://sketchfab.com/geyges',
      modelUrl: 'https://sketchfab.com/3d-models/mclaren-750s-d9c90e0bb53c450f88544559640143e0',
      license: 'Free Standard',
      faceCountLabel: '1.02M faces • 36 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/d9c90e0bb53c450f88544559640143e0/thumbnails/839ffab628da4fb0846e5c7efd4705f2/58ed295997974100af333fcf950f917c.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.35, 1.32, 3.7],
        target: [0, 0.54, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.72, 0.59, 1.94], normal: [-0.45, 0.2, 0.87] },
        bonnet: { position: [0, 0.72, 1.48], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.24, 1.03, 0.26], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.94, 0.62, 0.04], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.93, 0.34, 1.3], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.84, -1.08], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-yellow-950 via-zinc-950 to-black',
    soundProfile: { baseFreq: 110, maxFreq: 750, harmonics: 5, type: 'v8' },
    hotspots: [
      {
        id: 'headlights',
        title: 'Eye Socket LED Headlights',
        iconName: 'Sun',
        coordinates: { x: 39, y: 54 },
        isVisibleInPhoto: true,
        summary: 'Signature McLaren eye-socket headlight design.',
        details: { heading: 'Headlights', description: 'Integrated aerodynamic intake.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'Front Bonnet',
        iconName: 'Maximize2',
        coordinates: { x: 28, y: 47 },
        isVisibleInPhoto: true,
        summary: 'Low-slung aerodynamic bonnet.',
        details: { heading: 'Bonnet', description: 'Optimized front downforce.', specs: [{ label: 'Material', value: 'Carbon Fiber' }] }
      },
      {
        id: 'engine',
        title: '4.0L Twin-Turbo M840T V8',
        iconName: 'Cpu',
        coordinates: { x: 80, y: 35 },
        isVisibleInPhoto: false,
        summary: 'Twin-scroll turbocharged V8 engine.',
        details: { heading: 'Engine', description: 'Lightweight pistons from Senna.', specs: [{ label: 'Power', value: '750 PS' }] }
      },
      {
        id: 'doors',
        title: 'Dihedral Butterfly Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 75, y: 55 },
        isVisibleInPhoto: true,
        summary: 'Signature dihedral butterfly doors.',
        details: { heading: 'Doors', description: 'Monocage II carbon structure.', specs: [{ label: 'Type', value: 'Dihedral' }] }
      },
      {
        id: 'wheels',
        title: 'Super-Lightweight Wheels',
        iconName: 'Disc',
        coordinates: { x: 64, y: 64 },
        isVisibleInPhoto: true,
        summary: '10-spoke forged alloy wheels with ceramic brakes.',
        details: { heading: 'Brakes', description: 'PCCB carbon-ceramic.', specs: [{ label: 'Front Tyre', value: '245/35 R19' }] }
      },
      {
        id: 'cockpit',
        title: 'Driver-Centric Binnacle',
        iconName: 'Gauge',
        coordinates: { x: 48, y: 29 },
        isVisibleInPhoto: true,
        summary: 'Foldable instrument panel with active dynamics.',
        details: { heading: 'Cockpit', description: 'Active Dynamics Panel.', specs: [{ label: 'Display', value: 'Digital TFT' }] }
      }
    ]
  },
  {
    id: 'porsche-911-gt3-rs',
    name: 'Porsche 911 GT3 RS',
    brand: 'Porsche',
    tagline: 'Track Precision. Active Aerodynamics & DRS',
    year: 2023,
    price: '$241,300',
    topSpeed: '296 km/h (184 mph)',
    acceleration: '0-100 km/h in 3.2s',
    engine: '4.0L Naturally Aspirated Flat-6',
    power: '525 PS (518 hp)',
    weight: '1,450 kg (Kerb weight)',
    drivetrain: 'RWD, 7-Speed Porsche Doppelkupplung (PDK)',
    history: 'A no-compromise GT race car homologated for the road.',
    funFacts: ['First-ever production Porsche with a DRS (Drag Reduction System) on the rear wing.'],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Porsche_992_GT3_RS_DSC_9055.jpg?width=1920',
      photographer: 'Supercar_Roadster',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Porsche_992_GT3_RS_DSC_9055.jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: '80bf174857414a57ac9741567d3c4534',
      title: 'Porsche 992 GT3 RS',
      author: 'VTX',
      authorUrl: 'https://sketchfab.com/VTX_car',
      modelUrl: 'https://sketchfab.com/3d-models/porsche-992-gt3-rs-80bf174857414a57ac9741567d3c4534',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '346k faces • 75 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/80bf174857414a57ac9741567d3c4534/thumbnails/810c223af9b34c02adaabf49ab3ac9df/4a9f8714cdcd46d0b56d0851de4313c2.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.35, 1.38, 3.7],
        target: [0, 0.56, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.68, 0.68, 1.88], normal: [-0.4, 0.25, 0.88] },
        bonnet: { position: [0, 0.78, 1.46], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.24, 1.12, 0.22], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.92, 0.66, 0.04], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.92, 0.35, 1.24], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.88, -1.32], normal: [0, 0.8, -0.6] },
      },
    },
    themeBackground: 'from-emerald-950 via-neutral-950 to-black',
    soundProfile: { baseFreq: 160, maxFreq: 900, harmonics: 6, type: 'flat6' },
    hotspots: [
      {
        id: 'headlights',
        title: 'LED Matrix Headlights',
        iconName: 'Sun',
        coordinates: { x: 43, y: 48 },
        isVisibleInPhoto: true,
        summary: 'Porsche LED matrix main headlamps.',
        details: { heading: 'Headlights', description: 'Motorsport-derived housing.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'CFRP Front Hood & Vents',
        iconName: 'Maximize2',
        coordinates: { x: 26, y: 43 },
        isVisibleInPhoto: true,
        summary: 'Exposed carbon fiber front hood with active louvers.',
        details: { heading: 'Bonnet', description: 'Active louvers routing radiator air.', specs: [{ label: 'Material', value: 'CFRP' }] }
      },
      {
        id: 'engine',
        title: '4.0L Naturally Aspirated Flat-6',
        iconName: 'Cpu',
        coordinates: { x: 85, y: 40 },
        isVisibleInPhoto: false,
        summary: 'High-revving boxer engine screaming to 9,000 RPM.',
        details: { heading: 'Engine', description: 'Rigid valvetrain.', specs: [{ label: 'RPM', value: '9,000' }] }
      },
      {
        id: 'doors',
        title: 'Lightweight Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 74, y: 54 },
        isVisibleInPhoto: true,
        summary: 'CFRP doors with pull loops.',
        details: { heading: 'Doors', description: 'Lightweight interior door pulls.', specs: [{ label: 'Material', value: 'CFRP' }] }
      },
      {
        id: 'wheels',
        title: 'Center-Lock Wheels & Aero Blades',
        iconName: 'Disc',
        coordinates: { x: 56, y: 63 },
        isVisibleInPhoto: true,
        summary: 'Forged center-locks with carbon aero blades.',
        details: { heading: 'Brakes', description: 'PCCB carbon ceramic.', specs: [{ label: 'Front Tyre', value: '275/35 R20' }] }
      },
      {
        id: 'cockpit',
        title: 'RS Steering Wheel with Rotary Switches',
        iconName: 'Gauge',
        coordinates: { x: 47, y: 24 },
        isVisibleInPhoto: true,
        summary: 'Four individual rotary switches for suspension and DRS.',
        details: { heading: 'Cockpit', description: 'Direct motorsport controls.', specs: [{ label: 'Switches', value: '4 rotary' }] }
      }
    ]
  },
  {
    id: 'bugatti-chiron',
    name: 'Bugatti Chiron',
    brand: 'Bugatti',
    tagline: 'The Legendary 1,500 HP Quad-Turbo W16',
    year: 2018,
    price: '$3,000,000',
    topSpeed: '420 km/h (261 mph - electronically limited)',
    acceleration: '0-100 km/h in 2.4s',
    engine: '8.0L Quad-Turbocharged W16',
    power: '1,500 PS (1,479 hp)',
    weight: '1,995 kg (Dry weight)',
    drivetrain: 'AWD, 7-Speed Dual-Clutch',
    history: 'The ultimate hyper sports car icon.',
    funFacts: ['The engine consumes 60,000 liters of air per minute at top speed.'],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bugatti_Chiron,_GIMS_2018,_Le_Grand-Saconnex_(1X7A1765).jpg?width=1920',
      photographer: 'Yannick Bammert',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bugatti_Chiron,_GIMS_2018,_Le_Grand-Saconnex_(1X7A1765).jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: '065129f73f2849029909d8beeea760ff',
      title: '2016 Bugatti Chiron',
      author: 'Ddiaz Design',
      authorUrl: 'https://sketchfab.com/ddiaz-design',
      modelUrl: 'https://sketchfab.com/3d-models/2016-bugatti-chiron-065129f73f2849029909d8beeea760ff',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '309k faces • 28 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/065129f73f2849029909d8beeea760ff/thumbnails/9af036a1f1a14374beded09964069767/f227cebb524f4ee48746a3928a6a820e.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.45, 1.36, 3.8],
        target: [0, 0.56, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.74, 0.62, 1.96], normal: [-0.4, 0.2, 0.89] },
        bonnet: { position: [0, 0.78, 1.56], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.25, 1.08, 0.28], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.98, 0.64, 0.05], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.98, 0.35, 1.34], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.9, -1.12], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-blue-950 via-neutral-950 to-black',
    soundProfile: { baseFreq: 90, maxFreq: 600, harmonics: 8, type: 'w16' },
    hotspots: [
      {
        id: 'headlights',
        title: 'Square LED Headlamp Clusters',
        iconName: 'Sun',
        coordinates: { x: 15, y: 50 },
        isVisibleInPhoto: false,
        summary: 'Four-element square LED headlights per side.',
        details: { heading: 'Headlights', description: 'Four distinct LED cubes.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'Front Horseshoe Grille & Bonnet',
        iconName: 'Maximize2',
        coordinates: { x: 20, y: 45 },
        isVisibleInPhoto: false,
        summary: 'Iconic horseshoe grille and sculpted hood.',
        details: { heading: 'Bonnet', description: 'Hand-polished aluminum horseshoe.', specs: [{ label: 'Material', value: 'Aluminum & Carbon' }] }
      },
      {
        id: 'engine',
        title: '8.0L Quad-Turbo W16 Engine',
        iconName: 'Cpu',
        coordinates: { x: 54, y: 28 },
        isVisibleInPhoto: true,
        summary: 'Sixteen cylinders fed by four massive turbos.',
        details: { heading: 'W16 Engine', description: '1,500 horsepower titan.', specs: [{ label: 'Cylinders', value: '16' }] }
      },
      {
        id: 'doors',
        title: 'The Chiron C-Line & Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 18, y: 50 },
        isVisibleInPhoto: true,
        summary: 'Iconic brushed aluminum C-line signature curve.',
        details: { heading: 'C-Line', description: 'Solid milled aluminum side arc.', specs: [{ label: 'Material', value: 'Solid Aluminum' }] }
      },
      {
        id: 'wheels',
        title: 'Front Wheel & Titanium Calipers',
        iconName: 'Disc',
        coordinates: { x: 24, y: 61 },
        isVisibleInPhoto: true,
        summary: 'Michelin custom rubber on alloy rims.',
        details: { heading: 'Brakes', description: 'Titanium 8-piston calipers.', specs: [{ label: 'Front Tyre', value: '285/30 R20' }] }
      },
      {
        id: 'cockpit',
        title: 'Analog Diamond Dial Binnacle',
        iconName: 'Gauge',
        coordinates: { x: 34, y: 30 },
        isVisibleInPhoto: false,
        summary: 'Central analog speedometer with 1-carat diamond accent.',
        details: { heading: 'Cockpit', description: 'Machined from solid aluminum.', specs: [{ label: 'Accent', value: '1-carat diamond' }] }
      }
    ]
  },
  {
    id: 'bugatti-tourbillon',
    name: 'Bugatti Tourbillon',
    brand: 'Bugatti',
    tagline: 'Timeless Engineering. Naturally Aspirated V16 Hybrid',
    year: 2024,
    price: '$4,100,000',
    topSpeed: '445 km/h (276 mph)',
    acceleration: '0-100 km/h in 2.0s',
    engine: '8.3L Naturally Aspirated V16 (Cosworth) + 3 Electric Motors',
    power: '1,800 PS (1,775 hp)',
    weight: '1,995 kg (Kerb weight)',
    drivetrain: 'AWD, 8-Speed Dual-Clutch',
    history: 'The astonishing successor to the Chiron.',
    funFacts: ['Features a completely analog skeletonized instrument cluster crafted by Swiss watchmakers.'],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/2024_Bugatti_Tourbillon.jpg?width=1920',
      photographer: 'Alexandre Prevot',
      license: 'CC BY 2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:2024_Bugatti_Tourbillon.jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: '4f63f5a74611477989cefd9861b9784a',
      title: '2026 Bugatti Tourbillon',
      author: 'Ddiaz Design',
      authorUrl: 'https://sketchfab.com/ddiaz-design',
      modelUrl: 'https://sketchfab.com/3d-models/2026-bugatti-tourbillon-4f63f5a74611477989cefd9861b9784a',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '368k faces • 37 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/4f63f5a74611477989cefd9861b9784a/thumbnails/61787db740c441ddb758cc01a2bed130/a94ac793954e4ae7bc94cd6685970ad5.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.45, 1.35, 3.85],
        target: [0, 0.55, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.74, 0.6, 2.02], normal: [-0.45, 0.2, 0.87] },
        bonnet: { position: [0, 0.76, 1.6], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.24, 1.06, 0.3], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.98, 0.63, 0.06], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.98, 0.35, 1.36], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.88, -1.14], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-cyan-950 via-neutral-950 to-black',
    soundProfile: { baseFreq: 100, maxFreq: 880, harmonics: 8, type: 'v12' },
    hotspots: [
      {
        id: 'headlights',
        title: 'LED Headlamps & Air Inlets',
        iconName: 'Sun',
        coordinates: { x: 40, y: 54 },
        isVisibleInPhoto: true,
        summary: 'Sleek aerodynamic headlight arrays.',
        details: { heading: 'Headlights', description: 'High-intensity LED matrix.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'Front Horseshoe Bonnet',
        iconName: 'Maximize2',
        coordinates: { x: 26, y: 45 },
        isVisibleInPhoto: true,
        summary: 'Distinctive Bugatti horseshoe grille contour.',
        details: { heading: 'Bonnet', description: 'Optimized cooling channels.', specs: [{ label: 'Material', value: 'Carbon Composite' }] }
      },
      {
        id: 'engine',
        title: '8.3L V16 Naturally Aspirated Engine',
        iconName: 'Cpu',
        coordinates: { x: 85, y: 35 },
        isVisibleInPhoto: false,
        summary: 'Cosworth-developed V16 revving to 9,000 RPM.',
        details: { heading: 'V16 Engine', description: 'Natural aspiration + 3 electric motors.', specs: [{ label: 'RPM', value: '9,000' }] }
      },
      {
        id: 'doors',
        title: 'Dihedral Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 80, y: 49 },
        isVisibleInPhoto: true,
        summary: 'Dihedral doors opening into carbon chassis.',
        details: { heading: 'Doors', description: 'T800 carbon composite tub.', specs: [{ label: 'Type', value: 'Dihedral' }] }
      },
      {
        id: 'wheels',
        title: 'Multi-Spoke Aero Wheels',
        iconName: 'Disc',
        coordinates: { x: 67, y: 64 },
        isVisibleInPhoto: true,
        summary: 'Lightweight aero wheels with brake cooling.',
        details: { heading: 'Brakes', description: 'Carbon ceramic ventilated discs.', specs: [{ label: 'Brakes', value: 'Carbon Ceramic' }] }
      },
      {
        id: 'cockpit',
        title: 'Swiss Watchmaker Instrument Cluster',
        iconName: 'Gauge',
        coordinates: { x: 44, y: 27 },
        isVisibleInPhoto: true,
        summary: 'Stationary hub steering wheel with mechanical skeleton gauges.',
        details: { heading: 'Cockpit', description: 'Over 600 titanium & gemstone parts.', specs: [{ label: 'Craftsmanship', value: 'Horological' }] }
      }
    ]
  },
  {
    id: 'koenigsegg-jesko',
    name: 'Koenigsegg Jesko',
    brand: 'Koenigsegg',
    tagline: 'Light Speed Transmission & 1,600 HP V8',
    year: 2021,
    price: '$3,000,000',
    topSpeed: '483 km/h (300+ mph estimated / 531 km/h theoretical)',
    acceleration: '0-100 km/h in 2.5s',
    engine: '5.0L Twin-Turbocharged V8 (180-degree flat-plane)',
    power: '1,600 PS (1,578 hp on E85 fuel)',
    weight: '1,320 kg (Dry weight)',
    drivetrain: 'RWD, 9-Speed Koenigsegg Light Speed Transmission (LST)',
    history: 'Named after Jesko von Koenigsegg.',
    funFacts: ['The Light Speed Transmission (LST) has 9 forward gears and 7 wet clutches.'],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Koenigsegg_Jesko,_GIMS_2019,_Le_Grand-Saconnex_(GIMS1043).jpg?width=1920',
      photographer: 'Urszula Soltys',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Koenigsegg_Jesko,_GIMS_2019,_Le_Grand-Saconnex_(GIMS1043).jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: '18240b21b4d747c7b7e86a404c3a195a',
      title: '2023 Koenigsegg Jesko Attack',
      author: 'Ddiaz Design',
      authorUrl: 'https://sketchfab.com/ddiaz-design',
      modelUrl: 'https://sketchfab.com/3d-models/2023-koenigsegg-jesko-attack-18240b21b4d747c7b7e86a404c3a195a',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '375k faces • 37 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/18240b21b4d747c7b7e86a404c3a195a/thumbnails/03e4a65bd2684f559caf88f7b63d1712/98d321ac535d4ab49fded4c3199471f7.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.45, 1.35, 3.85],
        target: [0, 0.55, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.72, 0.58, 2.02], normal: [-0.45, 0.2, 0.87] },
        bonnet: { position: [0, 0.72, 1.54], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.24, 1.05, 0.28], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.96, 0.62, 0.06], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.96, 0.35, 1.34], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.86, -1.12], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-stone-900 via-zinc-950 to-black',
    soundProfile: { baseFreq: 130, maxFreq: 920, harmonics: 7, type: 'v8' },
    hotspots: [
      {
        id: 'headlights',
        title: 'Aero LED Headlamps',
        iconName: 'Sun',
        coordinates: { x: 21, y: 55 },
        isVisibleInPhoto: false,
        summary: 'Advanced LED headlamps with integrated downforce ducts.',
        details: { heading: 'Headlights', description: 'Optimized airflow integration.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'Front Bonnet & Splitter',
        iconName: 'Maximize2',
        coordinates: { x: 33, y: 50 },
        isVisibleInPhoto: false,
        summary: 'Active front spoiler and Triplex suspension housing.',
        details: { heading: 'Bonnet', description: 'Active aerodynamic front winglets.', specs: [{ label: 'Material', value: 'Carbon Fiber' }] }
      },
      {
        id: 'engine',
        title: '5.0L Flat-Plane V8 + Air Injection',
        iconName: 'Cpu',
        coordinates: { x: 68, y: 46 },
        isVisibleInPhoto: false,
        summary: 'World’s lightest V8 crankshaft with 20-bar air injection.',
        details: { heading: 'V8 Engine', description: '1,600 hp on E85 fuel.', specs: [{ label: 'Power', value: '1,600 hp' }] }
      },
      {
        id: 'doors',
        title: 'Dihedral Synchro-Helix Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 45, y: 52 },
        isVisibleInPhoto: false,
        summary: 'Proprietary dihedral synchro-helix actuation.',
        details: { heading: 'Doors', description: 'Rotating outwards and upwards.', specs: [{ label: 'Type', value: 'Synchro-Helix' }] }
      },
      {
        id: 'wheels',
        title: 'Aircore Carbon Fiber Wheels',
        iconName: 'Disc',
        coordinates: { x: 47, y: 52 },
        isVisibleInPhoto: true,
        summary: 'Hollow carbon-fiber wheels weighing less than 6 kg.',
        details: { heading: 'Wheels', description: 'Aircore hollow carbon fiber.', specs: [{ label: 'Weight', value: '< 6 kg' }] }
      },
      {
        id: 'cockpit',
        title: 'Smart Screen Steering Wheel',
        iconName: 'Gauge',
        coordinates: { x: 38, y: 44 },
        isVisibleInPhoto: false,
        summary: 'Gyroscopically mounted horizontal 5-inch Smart Screen.',
        details: { heading: 'Cockpit', description: 'Gyroscopic Smart Wheel display.', specs: [{ label: 'Display', value: '5-inch Gyro' }] }
      }
    ]
  },
  {
    id: 'pagani-utopia',
    name: 'Pagani Utopia',
    brand: 'Pagani',
    tagline: 'Mechanical Art. Twin-Turbo AMG V12 & Manual Shifter',
    year: 2023,
    price: '$2,500,000',
    topSpeed: '350 km/h (217 mph - electronically limited)',
    acceleration: '0-100 km/h in 3.1s',
    engine: '6.0L Twin-Turbocharged Mercedes-AMG V12',
    power: '864 PS (852 hp)',
    weight: '1,280 kg (Dry weight)',
    drivetrain: 'RWD, 7-Speed Manual or Automated Manual with Exposed Linkage',
    history: 'Horacio Pagani’s masterpiece succeeding the Zonda and Huayra.',
    funFacts: ['Features a gated 7-speed manual gearbox with an exposed mechanical linkage.'],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/2024_Pagani_Utopia_%28no._26%29_in_Yellow_and_Black%2C_front_right.jpg?width=1920',
      photographer: 'Supercar_Roadster',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:2024_Pagani_Utopia_(no._26)_in_Yellow_and_Black,_front_right.jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: '75e0102fbaf1424bb53f5357ee49bc73',
      title: '2023 Pagani Utopia',
      author: 'Ddiaz Design',
      authorUrl: 'https://sketchfab.com/ddiaz-design',
      modelUrl: 'https://sketchfab.com/3d-models/2023-pagani-utopia-75e0102fbaf1424bb53f5357ee49bc73',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '335k faces • 26 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/75e0102fbaf1424bb53f5357ee49bc73/thumbnails/61dbb6a471624862baa0fc46c14cb90a/06600a51047345968f53bb23edc5c43b.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [3.4, 1.35, 3.8],
        target: [0, 0.55, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [0.72, 0.62, 1.96], normal: [0.45, 0.2, 0.87] },
        bonnet: { position: [0, 0.75, 1.52], normal: [0, 0.85, 0.52] },
        cockpit: { position: [0.24, 1.06, 0.28], normal: [0.2, 0.85, 0.48] },
        doors: { position: [0.95, 0.63, 0.05], normal: [1, 0.15, 0] },
        wheels: { position: [0.95, 0.35, 1.32], normal: [1, 0.05, 0.1] },
        engine: { position: [0, 0.86, -1.1], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-amber-950 via-stone-950 to-black',
    soundProfile: { baseFreq: 110, maxFreq: 800, harmonics: 6, type: 'v12' },
    hotspots: [
      {
        id: 'headlights',
        title: 'Double Pod LED Headlights',
        iconName: 'Sun',
        coordinates: { x: 61, y: 60 },
        isVisibleInPhoto: true,
        summary: 'Signature Pagani floating double pod headlamp design.',
        details: { heading: 'Headlights', description: 'Exposed dual pods.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'Front Bonnet & Active Flaps',
        iconName: 'Maximize2',
        coordinates: { x: 79, y: 46 },
        isVisibleInPhoto: true,
        summary: 'Artisanal carbon-titanium front lid.',
        details: { heading: 'Bonnet', description: 'Carbo-Triax HP62 composite.', specs: [{ label: 'Material', value: 'Carbo-Triax' }] }
      },
      {
        id: 'engine',
        title: 'Mercedes-AMG V12 Engine',
        iconName: 'Cpu',
        coordinates: { x: 20, y: 35 },
        isVisibleInPhoto: false,
        summary: 'Custom-built AMG V12 producing 864 hp.',
        details: { heading: 'AMG V12', description: 'Twin-turbocharged 6.0L V12.', specs: [{ label: 'Power', value: '864 hp' }] }
      },
      {
        id: 'doors',
        title: 'Butterfly Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 32, y: 57 },
        isVisibleInPhoto: true,
        summary: 'Exquisite butterfly doors opening into carbon-titanium interior.',
        details: { heading: 'Doors', description: 'Artisanal leather and aluminum.', specs: [{ label: 'Type', value: 'Butterfly' }] }
      },
      {
        id: 'wheels',
        title: 'Turbine-Style Forged Wheels',
        iconName: 'Disc',
        coordinates: { x: 49, y: 67 },
        isVisibleInPhoto: true,
        summary: 'Turbine extractor wheels pulling hot air from carbon brakes.',
        details: { heading: 'Brakes', description: 'Brembo carbon-ceramic.', specs: [{ label: 'Front Tyre', value: '265/35 R21' }] }
      },
      {
        id: 'cockpit',
        title: 'Analog Watch-Face Dials & Gated Shifter',
        iconName: 'Gauge',
        coordinates: { x: 58, y: 29 },
        isVisibleInPhoto: true,
        summary: 'Zero digital screens, pure mechanical chronographs.',
        details: { heading: 'Cockpit', description: 'Exposed mechanical linkage shifter.', specs: [{ label: 'Transmission', value: '7-speed Manual' }] }
      }
    ]
  },
  {
    id: 'aston-martin-valhalla',
    name: 'Aston Martin Valhalla',
    brand: 'Aston Martin',
    tagline: 'Formula 1 on the Road. Active Aero & Triple Motor Hybrid',
    year: 2025,
    price: '$800,000',
    topSpeed: '350 km/h (217 mph)',
    acceleration: '0-100 km/h in 2.5s',
    engine: '4.0L Twin-Turbo Flat-Plane V8 + 3 Electric Motors',
    power: '1,012 PS (998 hp)',
    weight: '1,550 kg (Dry weight)',
    drivetrain: 'AWD, 8-Speed Dual-Clutch with E-Reverse',
    history: 'Developed with aerodynamic expertise from Aston Martin Aramco Formula One Team.',
    funFacts: ['Generates over 600 kg of downforce at 240 km/h via active front and rear wings.'],
    photo: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/2026_Aston_Martin_Valhalla_SCD_26.jpg?width=1920',
      photographer: 'Supercar_Roadster',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:2026_Aston_Martin_Valhalla_SCD_26.jpg'
    },
    model3D: {
      provider: 'sketchfab',
      sketchfabUid: 'deeba86cc31e47de90237cafdf2be348',
      title: '2026 Aston Martin Valhalla',
      author: 'Ddiaz Design',
      authorUrl: 'https://sketchfab.com/ddiaz-design',
      modelUrl: 'https://sketchfab.com/3d-models/2026-aston-martin-valhalla-deeba86cc31e47de90237cafdf2be348',
      license: 'CC Attribution-NonCommercial-ShareAlike',
      faceCountLabel: '146k faces • 42 PBR textures',
      previewImageUrl: 'https://media.sketchfab.com/models/deeba86cc31e47de90237cafdf2be348/thumbnails/6f436087e9924a5eb4a37768099eaf9a/4ab3b10e996a47cdb03680420b49294c.jpeg',
      upAxis: 'y',
      cameraDefault: {
        eye: [-3.4, 1.32, 3.8],
        target: [0, 0.54, 0],
      },
      minDistance: 2.2,
      maxDistance: 8.5,
      minElevation: 0.25,
      anchors: {
        headlights: { position: [-0.72, 0.56, 2.0], normal: [-0.45, 0.2, 0.87] },
        bonnet: { position: [0, 0.72, 1.54], normal: [0, 0.85, 0.52] },
        cockpit: { position: [-0.24, 1.02, 0.28], normal: [-0.2, 0.85, 0.48] },
        doors: { position: [-0.96, 0.61, 0.06], normal: [-1, 0.15, 0] },
        wheels: { position: [-0.96, 0.34, 1.34], normal: [-1, 0.05, 0.1] },
        engine: { position: [0, 0.84, -1.12], normal: [0, 0.82, -0.57] },
      },
    },
    themeBackground: 'from-teal-950 via-neutral-950 to-black',
    soundProfile: { baseFreq: 120, maxFreq: 820, harmonics: 6, type: 'v8' },
    hotspots: [
      {
        id: 'headlights',
        title: 'Matrix LED Headlamps',
        iconName: 'Sun',
        coordinates: { x: 51, y: 54 },
        isVisibleInPhoto: true,
        summary: 'Sleek Aston Martin signature LED headlamps.',
        details: { heading: 'Headlights', description: 'Advanced LED matrix lighting.', specs: [{ label: 'Type', value: 'LED' }] }
      },
      {
        id: 'bonnet',
        title: 'Front Venturi Bonnet',
        iconName: 'Maximize2',
        coordinates: { x: 66, y: 52 },
        isVisibleInPhoto: true,
        summary: 'F1-inspired front venturi tunnels and nose cone.',
        details: { heading: 'Bonnet', description: 'Active front aerodynamics.', specs: [{ label: 'Material', value: 'Carbon Fiber' }] }
      },
      {
        id: 'engine',
        title: 'Flat-Plane V8 + Triple E-Motors',
        iconName: 'Cpu',
        coordinates: { x: 25, y: 35 },
        isVisibleInPhoto: false,
        summary: 'Custom flat-plane crank twin-turbo V8 + 3 e-motors.',
        details: { heading: 'Hybrid V8', description: '1,012 PS total output.', specs: [{ label: 'Power', value: '1,012 PS' }] }
      },
      {
        id: 'doors',
        title: 'Dihedral Doors',
        iconName: 'DoorClosed',
        coordinates: { x: 32, y: 55 },
        isVisibleInPhoto: true,
        summary: 'Dihedral doors opening into F1 carbon tub.',
        details: { heading: 'Doors', description: 'F1 semi-reclined seating access.', specs: [{ label: 'Type', value: 'Dihedral' }] }
      },
      {
        id: 'wheels',
        title: 'Carbon Composite Wheels',
        iconName: 'Disc',
        coordinates: { x: 42, y: 61 },
        isVisibleInPhoto: true,
        summary: 'Lightweight wheels with active aero brakes.',
        details: { heading: 'Brakes', description: 'Carbon-ceramic matrix.', specs: [{ label: 'Front Tyre', value: '20-inch Michelin' }] }
      },
      {
        id: 'cockpit',
        title: 'F1 Pushrod HMI Display',
        iconName: 'Gauge',
        coordinates: { x: 53, y: 34 },
        isVisibleInPhoto: true,
        summary: 'Aston Martin HMI infotainment with F1 steering yoke.',
        details: { heading: 'Cockpit', description: 'Race-inspired rectangular steering yoke.', specs: [{ label: 'Interface', value: 'AM HMI' }] }
      }
    ]
  }
];
