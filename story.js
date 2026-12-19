// Ang Pandesal Tuwing Alas-Singko ng Umaga — V3 Cinematic Edition (8 scenes, rich props, 4 walks, 1-2 word captions)
import * as SETS from './sets3d.js';
import { focusCam } from './focuscam.js';
import { stepFrames } from './events.js';
import { M, clamp, ramp, lerp } from './motion.js';
import LIPS from './lips_data.js';
import { talk } from './lips.js';

export const FPS = 30;
export const TOTAL = 9586;
export const GROUND_Y = 0;

// Warm sepia-golden flashback range for phone renderer golden vignette
if (typeof window !== 'undefined') {
  window.FLASHBACK_RANGES = [[4066, 5745]];
}

// ---------- 8 Rich Story-Matched Scenes ----------
export const SHOTS = [
  { id: 'barrio_dawn',       a: 0,    b: 1340, light: 'dawn' },
  { id: 'bakery',            a: 1341, b: 1940, light: 'bakeryWarm' },
  { id: 'sala_morning',      a: 1941, b: 4065, light: 'morningIndoor' },
  { id: 'flashback_kubo',    a: 4066, b: 5245, light: 'flashbackGolden' },
  { id: 'flashback_decades', a: 5246, b: 5745, light: 'decadesGold' },
  { id: 'memory_fade',       a: 5746, b: 6320, light: 'coolMemory' },
  { id: 'kitchen_reveal',    a: 6321, b: 8875, light: 'kitchenMorning' },
  { id: 'ending_golden',     a: 8876, b: 9585, light: 'goldenMorning' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- 8 Expressive Cinematic Lighting Moods ----------
export const LIGHTS = {
  dawn: {
    az: 120, el: 12, sun: '#9ab4dc', sunI: 1.05, sky: '#4d6084', ground: '#2a2e3a', hemi: 0.72,
    fog: '#3d4c68', fogNear: 28, fogFar: 420, skyTop: '#18233d', skyHor: '#566482',
    sunDisc: '#ffd09c', sunSize: 0.002, sat: 0.94, shadow: '#6f7ca0', shadowExt: 22, cast: '#4a5578',
    vig: 0.34, lightsOn: 1, night: 0.16, sunColCard: '#ffe0b0',
  },
  bakeryWarm: {
    az: 135, el: 48, sun: '#ffe6b8', sunI: 2.15, sky: '#f4e0be', ground: '#8c7258', hemi: 1.20,
    fog: '#f2e0c4', fogNear: 50, fogFar: 500, skyTop: '#8aa4c8', skyHor: '#f2dec0',
    sunDisc: '#fff2d0', sunSize: 0, sat: 1.10, shadow: '#cdb8a2', shadowExt: 16, cast: '#b49e8a',
    vig: 0.24,
  },
  morningIndoor: {
    az: 128, el: 50, sun: '#fff5e4', sunI: 2.02, sky: '#dde8f4', ground: '#94826e', hemi: 1.22,
    fog: '#e6eef5', fogNear: 55, fogFar: 550, skyTop: '#6e9cd4', skyHor: '#dce8f4',
    sunDisc: '#fff5d8', sunSize: 0, sat: 1.04, shadow: '#cbd2e0', shadowExt: 16, cast: '#b4bccb',
    vig: 0.20,
  },
  flashbackGolden: {
    az: 196, el: 16, sun: '#ffb464', sunI: 2.30, sky: '#f2c18a', ground: '#6d5440', hemi: 0.98,
    fog: '#edc08e', fogNear: 36, fogFar: 480, skyTop: '#5c6b98', skyHor: '#f2c088',
    sunDisc: '#ffe092', sunSize: 0.006, sat: 0.72, shadow: '#d6b49e', shadowExt: 24, cast: '#ab8f7c',
    vig: 0.54,
  },
  decadesGold: {
    az: 165, el: 34, sun: '#ffc984', sunI: 2.15, sky: '#e6c8a4', ground: '#785e48', hemi: 1.08,
    fog: '#e6caa8', fogNear: 46, fogFar: 480, skyTop: '#68769c', skyHor: '#e8c49c',
    sunDisc: '#ffe298', sunSize: 0, sat: 0.76, shadow: '#c8b0a0', shadowExt: 16, cast: '#a68e80',
    vig: 0.48,
  },
  coolMemory: {
    az: 145, el: 34, sun: '#b8cce6', sunI: 1.40, sky: '#8ea4c4', ground: '#4a5468', hemi: 0.96,
    fog: '#7e92b0', fogNear: 42, fogFar: 460, skyTop: '#2c3c5c', skyHor: '#889cb8',
    sunDisc: '#d4e2f4', sunSize: 0, sat: 0.82, shadow: '#8c9cb8', shadowExt: 16, cast: '#6c7c9a',
    vig: 0.38, night: 0.14, sunColCard: '#d4e2f8',
  },
  kitchenMorning: {
    az: 132, el: 52, sun: '#fff3dc', sunI: 2.08, sky: '#e6edf4', ground: '#968470', hemi: 1.24,
    fog: '#ebeef2', fogNear: 55, fogFar: 550, skyTop: '#76a0d2', skyHor: '#e2ebf2',
    sunDisc: '#fff6da', sunSize: 0, sat: 1.05, shadow: '#ccd2de', shadowExt: 16, cast: '#b6bcc8',
    vig: 0.22,
  },
  goldenMorning: {
    az: 112, el: 28, sun: '#ffd494', sunI: 2.30, sky: '#f8dfc0', ground: '#8c7258', hemi: 1.20,
    fog: '#f5dfbe', fogNear: 50, fogFar: 550, skyTop: '#5c8ed0', skyHor: '#f8e0be',
    sunDisc: '#ffeaad', sunSize: 0.003, sat: 1.12, shadow: '#d6bea8', shadowExt: 18, cast: '#bca48e',
    vig: 0.24,
  },
};
export const lightFor = (S) => LIGHTS[S.light] || LIGHTS.morningIndoor;

// ---------- 4 Walk Configurations (shared between walkPath & stepFrames SFX) ----------
const WALK_DAWN      = { f0: 985,  f1: 1335, from: [-3.1, 0, -1.5],     to: [1.4, 0, -1.1],       run: false, s: 0.96, stride: 0.36 };
const WALK_SALA      = { f0: 2585, f1: 2685, from: [0.45, 0.055, -0.45], to: [-0.38, 0.055, -0.42], run: false, s: 0.96, stride: 0.34 };
const WALK_FLASHBACK = { f0: 4545, f1: 4745, from: [-8.8, 0, -5.5],      to: [-11.05, 0, -6.08],    run: false, s: 1.0,  stride: 0.40 };
const WALK_COMFORT   = { f0: 5760, f1: 5910, from: [0.65, 0.055, -0.58], to: [-0.32, 0.055, -0.58], run: false, s: 0.96, stride: 0.34 };

// ---------- Rich Custom 3D Prop Builders ----------
function makePandesalBag(THREE, toon) {
  const g = new THREE.Group();
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.12), toon({ color: '#c49562' }));
  bag.position.y = 0.12; g.add(bag);
  const fold = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.05, 0.125), toon({ color: '#b0804e' }));
  fold.position.set(0, 0.23, 0.005); fold.rotation.x = 0.15; g.add(fold);
  for (const [bx, bz] of [[-0.04, 0], [0.04, -0.01]]) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), toon({ color: '#d99a52' }));
    bun.scale.set(1.1, 0.8, 1.0); bun.position.set(bx, 0.25, bz); g.add(bun);
  }
  return g;
}

function makeBakeryBasket(THREE, toon) {
  const g = new THREE.Group();
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.14, 14), toon({ color: '#a87a46' }));
  basket.position.y = 0.07; g.add(basket);
  for (const [bx, by, bz] of [[-0.08, 0.14, 0.04], [0.08, 0.14, 0.04], [0, 0.15, -0.06], [-0.04, 0.17, 0], [0.05, 0.17, -0.02]]) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), toon({ color: '#d89648' }));
    bun.scale.set(1.15, 0.8, 1.0); bun.position.set(bx, by, bz); g.add(bun);
  }
  return g;
}

function makePandesalPlate(THREE, toon) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.025, 18), toon({ color: '#f5f2ea', shiny: 0.6 }));
  plate.position.y = 0.013; g.add(plate);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.008, 8, 20), toon({ color: '#4d7aa8' }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.025; g.add(rim);
  for (const [bx, bz] of [[-0.06, 0.01], [0.05, -0.02]]) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), toon({ color: '#d89648' }));
    bun.scale.set(1.15, 0.78, 0.95); bun.position.set(bx, 0.055, bz); g.add(bun);
    const butter = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.03), toon({ color: '#ffe169' }));
    butter.position.set(bx, 0.095, bz); g.add(butter);
  }
  return g;
}

function makeButterAndCoffeePot(THREE, toon) {
  const g = new THREE.Group();
  // Yellow butter tin
  const bTin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.05, 14), toon({ color: '#f2c84b', shiny: 0.65 }));
  bTin.position.set(-0.18, 0.025, 0.04); g.add(bTin);
  // Stainless thermos / coffee kettle
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.22, 14), toon({ color: '#c4ccd6', shiny: 0.85 }));
  pot.position.set(0.18, 0.11, -0.04); g.add(pot);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.03, 14), toon({ color: '#2b323d' }));
  lid.position.set(0.18, 0.23, -0.04); g.add(lid);
  return g;
}

function makeCoffeeCup(THREE, toon) {
  const g = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.095, 14), toon({ color: '#efeae0', shiny: 0.6 }));
  cup.position.y = 0.048; g.add(cup);
  const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.01, 14), toon({ color: '#3b2416', shiny: 0.7 }));
  coffee.position.y = 0.09; g.add(coffee);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 12, Math.PI), toon({ color: '#efeae0' }));
  handle.rotation.z = -Math.PI / 2; handle.position.set(0.052, 0.05, 0); g.add(handle);
  return g;
}

function makeWallClock5AM(THREE, toon) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20), toon({ color: '#644428' }));
  rim.rotation.x = Math.PI / 2; g.add(rim);
  const face = SETS.makeCanvasPlane(THREE, 0.38, 0.38, (ctx, W, H) => {
    ctx.fillStyle = '#faf4e6'; ctx.beginPath(); ctx.arc(W / 2, H / 2, W * 0.48, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#332820'; ctx.lineWidth = 5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(a) * W * 0.36, H / 2 + Math.sin(a) * H * 0.36);
      ctx.lineTo(W / 2 + Math.cos(a) * W * 0.43, H / 2 + Math.sin(a) * H * 0.43);
      ctx.stroke();
    }
    // 5:00 AM hands!
    ctx.lineCap = 'round'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2 + W * 0.14, H / 2 + H * 0.22); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.lineTo(W / 2, H / 2 - H * 0.34); ctx.stroke();
  }, 256);
  face.position.z = 0.03; g.add(face);
  return g;
}

function makeWoodenTable(THREE, kit) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(kit.tbox(1.35, 0.07, 0.78, 1), kit.mat.planks());
  top.position.y = 0.75; g.add(top);
  for (const [lx, lz] of [[-0.58, -0.30], [0.58, -0.30], [-0.58, 0.30], [0.58, 0.30]]) {
    const leg = new THREE.Mesh(kit.tbox(0.07, 0.74, 0.07, 1), kit.mat.beam());
    leg.position.set(lx, 0.37, lz); g.add(leg);
  }
  return g;
}

function makeWoodenChair(THREE, kit) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(kit.tbox(0.46, 0.05, 0.44, 1), kit.mat.planks());
  seat.position.y = 0.44; g.add(seat);
  const back = new THREE.Mesh(kit.tbox(0.46, 0.46, 0.05, 1), kit.mat.planks());
  back.position.set(0, 0.70, -0.20); g.add(back);
  for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
    const leg = new THREE.Mesh(kit.tbox(0.045, 0.44, 0.045, 1), kit.mat.beam());
    leg.position.set(lx, 0.22, lz); g.add(leg);
  }
  return g;
}

function makeBreadTinWithNote(THREE, toon) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.28), toon({ color: '#b5493a', shiny: 0.65 }));
  body.position.y = 0.11; g.add(body);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.425, 0.05, 0.285), toon({ color: '#e8c47a', shiny: 0.7 }));
  band.position.y = 0.11; g.add(band);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.22, -0.14);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.035, 0.29), toon({ color: '#c45646', shiny: 0.65 }));
  lid.position.set(0, 0.017, 0.14);
  lidPivot.add(lid);

  const note = SETS.makeCanvasPlane(THREE, 0.36, 0.24, (ctx, W, H) => {
    ctx.fillStyle = '#f4e6be'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(220, 200, 150, 0.7)';
    ctx.fillRect(W * 0.42, 4, W * 0.16, 16);
    ctx.strokeStyle = 'rgba(130, 155, 190, 0.35)'; ctx.lineWidth = 2;
    for (let y = 58; y < H - 18; y += 34) {
      ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(W - 18, y); ctx.stroke();
    }
    ctx.fillStyle = '#3b2b20';
    ctx.textAlign = 'center';
    ctx.font = 'italic bold 32px Georgia, serif';
    ctx.fillText('Enteng,', W / 2, 54);
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('kapag hindi na kita makilala,', W / 2, 102);
    ctx.fillText('huwag kang titigil sa pandesal', W / 2, 144);
    ctx.fillText('tuwing alas-singko.', W / 2, 186);
    ctx.font = 'italic bold 26px Georgia, serif';
    ctx.fillText('Doon kita laging maaalala.', W / 2, 236);
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('— Pacing', W * 0.74, 282);
  }, 512);
  note.rotation.x = Math.PI / 2;
  note.position.set(0, -0.002, 0.14);
  lidPivot.add(note);

  g.add(lidPivot);
  g.userData.lidPivot = lidPivot;
  return g;
}

// ---------- 3D Sets & Story Props ----------
export const PROPS = {
  bakerySet: {
    make: ({ THREE, kit, toon }) => SETS.makeKitchenBakerySet(THREE, kit, toon, { signText: 'PANADERYA' }),
    at: (o, f) => { o.visible = (shotAt(f).id === 'bakery'); },
  },
  salaSet: {
    make: ({ THREE, kit, toon }) => SETS.makeInteriorRoomSet(THREE, kit, toon, {
      wallCol: '#f3e7d1', wainscotCol: '#b68c60', photoLabel: 'PAMILYA',
    }),
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'sala_morning' || id === 'flashback_decades' || id === 'ending_golden');
    },
  },
  bedroomSet: {
    make: ({ THREE, kit, toon }) => SETS.makeBedroomSet(THREE, kit, toon, { night: false }),
    at: (o, f) => { o.visible = (shotAt(f).id === 'memory_fade'); },
  },
  kitchenSet: {
    make: ({ THREE, kit, toon }) => SETS.makeKitchenBakerySet(THREE, kit, toon, { signText: 'KUSINA' }),
    at: (o, f) => { o.visible = (shotAt(f).id === 'kitchen_reveal'); },
  },
  wallClock: {
    make: ({ THREE, toon }) => makeWallClock5AM(THREE, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'sala_morning' || id === 'kitchen_reveal');
      o.position.set(0.95, 2.05, -1.58);
    },
  },
  bakeryBasket: {
    make: ({ THREE, toon }) => makeBakeryBasket(THREE, toon),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'bakery');
      o.position.set(0.88, 0.91, -1.04);
    },
  },
  butterPot: {
    make: ({ THREE, toon }) => makeButterAndCoffeePot(THREE, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'sala_morning') {
        o.visible = true; o.position.set(0.75, 0.84, -0.92);
      } else if (id === 'kitchen_reveal') {
        o.visible = true; o.position.set(-0.92, 0.91, -1.04);
      } else {
        o.visible = false;
      }
    },
  },
  salaTable: {
    make: ({ THREE, kit }) => makeWoodenTable(THREE, kit),
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'sala_morning') {
        o.visible = true; o.position.set(0.65, 0.055, -0.82);
      } else if (id === 'flashback_decades' || id === 'ending_golden') {
        o.visible = true; o.position.set(0.0, 0.055, -0.70);
      } else {
        o.visible = false;
      }
    },
  },
  lolaChair: {
    make: ({ THREE, kit }) => makeWoodenChair(THREE, kit),
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'sala_morning') {
        o.visible = true; o.position.set(-0.92, 0.055, -0.72); o.rotation.y = 0.25;
      } else if (id === 'flashback_decades' || id === 'ending_golden') {
        o.visible = true; o.position.set(0.54, 0.055, -0.78); o.rotation.y = -0.35;
      } else {
        o.visible = false;
      }
    },
  },
  loloChair: {
    make: ({ THREE, kit }) => makeWoodenChair(THREE, kit),
    at: (o, f) => {
      const id = shotAt(f).id;
      o.visible = (id === 'flashback_decades' || id === 'ending_golden');
      o.position.set(-0.54, 0.055, -0.78); o.rotation.y = 0.35;
    },
  },
  flashbackBench: {
    make: ({ W3, kit }) => W3.makeBench(kit, { w: 1.65, seatH: 0.44 }).group,
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'flashback_kubo');
      o.position.set(-11.4, 0, -6.2); o.rotation.y = 0.18;
    },
  },
  pandesalBag: {
    make: ({ THREE, toon }) => makePandesalBag(THREE, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'bakery') {
        o.visible = true;
        const u = M.smooth(ramp(f, 1765, 1855));
        o.position.set(lerp(0.25, -0.35, u), 0.91 + Math.sin(u * Math.PI) * 0.08, lerp(-1.05, -0.78, u));
      } else if (id === 'sala_morning') {
        o.visible = true; o.position.set(0.95, 0.84, -0.82);
      } else if (id === 'flashback_kubo') {
        o.visible = (f >= 4545);
        if (f < 4745) {
          const u = clamp((f - 4545) / 200, 0, 1);
          o.position.set(lerp(-8.8, -11.05, u) + 0.15, 0.82, lerp(-5.5, -6.08, u) + 0.1);
        } else {
          o.position.set(-11.4, 0.44, -6.12);
        }
      } else if (id === 'flashback_decades') {
        o.visible = true; o.position.set(-0.22, 0.84, -0.72);
      } else {
        o.visible = false;
      }
    },
  },
  pandesalPlate: {
    make: ({ THREE, toon }) => makePandesalPlate(THREE, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'sala_morning') {
        o.visible = (f >= 2230);
        if (f < 2585) {
          o.position.set(0.45, 0.84, -0.78);
        } else if (f < 2690) {
          const u = M.smooth(ramp(f, 2585, 2685));
          o.position.set(lerp(0.45, -0.45, u), 0.92, lerp(-0.62, -0.52, u));
        } else {
          o.position.set(-0.56, 0.72, -0.56);
        }
      } else if (id === 'flashback_decades' || id === 'ending_golden') {
        o.visible = true; o.position.set(0.0, 0.84, -0.70);
      } else if (id === 'kitchen_reveal') {
        o.visible = true; o.position.set(-0.48, 0.91, -0.96);
      } else {
        o.visible = false;
      }
    },
  },
  coffeeCup: {
    make: ({ THREE, toon }) => makeCoffeeCup(THREE, toon),
    at: (o, f) => {
      const id = shotAt(f).id;
      if (id === 'sala_morning') {
        o.visible = (f >= 2475); o.position.set(0.22, 0.84, -0.76);
      } else if (id === 'flashback_decades' || id === 'ending_golden') {
        o.visible = true; o.position.set(0.28, 0.84, -0.68);
      } else {
        o.visible = false;
      }
    },
  },
  breadTin: {
    make: ({ THREE, toon }) => makeBreadTinWithNote(THREE, toon),
    at: (o, f) => {
      o.visible = (shotAt(f).id === 'kitchen_reveal');
      o.position.set(0.08, 0.91, -0.98);
      const openU = M.smooth(ramp(f, 7075, 7225));
      o.userData.lidPivot.rotation.x = -openU * 1.62;
    },
  },
};

// ---------- Focus Camera (42 smooth cues aligned to words.json) ----------
const walkDawnAt = (f) => {
  const u = clamp((f - WALK_DAWN.f0) / (WALK_DAWN.f1 - WALK_DAWN.f0), 0, 1);
  return [lerp(WALK_DAWN.from[0], WALK_DAWN.to[0], u), 1.05, lerp(WALK_DAWN.from[2], WALK_DAWN.to[2], u)];
};
const walkFbAt = (f) => {
  const u = clamp((f - WALK_FLASHBACK.f0) / (WALK_FLASHBACK.f1 - WALK_FLASHBACK.f0), 0, 1);
  return [lerp(WALK_FLASHBACK.from[0], WALK_FLASHBACK.to[0], u), 1.05, lerp(WALK_FLASHBACK.from[2], WALK_FLASHBACK.to[2], u)];
};

export const FOCUS = focusCam([
  // Scene 1: Barrio Dawn
  { f: 0,    scene: 'barrio_dawn', at: [-3.1, 1.25, -3.5], size: 3.1, az: 8, el: 8 },
  { f: 424,  at: [-1.0, 1.5, -4.5], size: 7.2, az: 6, el: 12, say: 'kalsada' },
  { f: 731,  at: [-3.1, 1.35, -3.8], size: 3.2, az: 10, el: 8, say: 'pinto' },
  { f: 851,  at: [-3.1, 1.15, -2.2], size: 2.6, az: 6, el: 8, say: 'barya' },
  { f: 1031, at: walkDawnAt, size: 3.4, az: 12, el: 10, say: 'naglalakad' },

  // Scene 2: Panaderya
  { f: 1341, scene: 'bakery', at: [0.0, 1.25, -0.75], size: 3.8, az: 0, el: 8 },
  { f: 1381, at: [-0.55, 1.32, -0.55], size: 2.3, az: 12, el: 7, say: 'Anim' },
  { f: 1541, at: [0.45, 1.32, -1.25], size: 2.3, az: -10, el: 7, say: 'tindera' },
  { f: 1815, at: [-0.05, 1.05, -0.92], size: 1.9, az: 4, el: 12, say: 'supot' },

  // Scene 3: Sala Morning
  { f: 1941, scene: 'sala_morning', at: [-0.2, 1.15, -0.65], size: 4.2, az: 0, el: 8 },
  { f: 2067, at: [-0.90, 1.18, -0.68], size: 2.4, az: 8, el: 7, say: 'Nakaupo' },
  { f: 2312, at: [0.55, 1.12, -0.75], size: 2.5, az: -8, el: 10, say: 'mantikilya' },
  { f: 2594, at: [-0.25, 1.15, -0.55], size: 3.4, az: 4, el: 8, say: 'Lumalapit' },
  { f: 2691, at: [-0.38, 1.32, -0.45], size: 2.3, az: 10, el: 7, say: 'Magandang' },
  { f: 2772, at: [-0.90, 1.22, -0.68], size: 2.2, az: -8, el: 7, say: 'Titingin' },
  { f: 3044, at: [-0.90, 1.24, -0.68], size: 2.0, az: -6, el: 6, say: 'Sino' },
  { f: 3256, at: [1.05, 1.32, -0.45], size: 2.3, az: -12, el: 7, say: 'nasasaktan' },
  { f: 3438, at: [-0.38, 1.32, -0.45], size: 2.2, az: 8, el: 7, say: 'ngiti' },
  { f: 3527, at: [-0.38, 1.32, -0.45], size: 2.3, az: 6, el: 7, say: 'Enteng' },
  { f: 3738, at: [-0.88, 1.20, -0.66], size: 2.1, az: -6, el: 7, say: 'tinapay' },
  { f: 3930, at: [-0.88, 1.22, -0.66], size: 2.0, az: -4, el: 6, say: 'sarap' },

  // Scene 4: Flashback Kubo
  { f: 4066, scene: 'flashback_kubo', at: [-11.4, 1.5, -7.8], size: 5.8, az: -6, el: 10 },
  { f: 4719, at: walkFbAt, size: 3.6, az: -8, el: 9, say: 'panaderya' },
  { f: 4900, at: [-11.4, 1.05, -6.15], size: 3.0, az: -6, el: 8, say: 'bangko' },
  { f: 5053, at: [-11.4, 1.15, -6.15], size: 2.4, az: -6, el: 7, say: 'hirap' },

  // Scene 4b: NEW Decades Passing in Warm Family Sala
  { f: 5246, scene: 'flashback_decades', at: [0.0, 1.18, -0.68], size: 4.0, az: 0, el: 8 },
  { f: 5450, at: [0.0, 1.18, -0.68], size: 3.2, az: 4, el: 8 },

  // Scene 5: Memory Fade (Bedroom)
  { f: 5746, scene: 'memory_fade', at: [-0.10, 1.18, -0.58], size: 3.6, az: 4, el: 8 },
  { f: 5970, at: [-0.18, 1.22, -0.55], size: 2.3, az: -4, el: 7, say: 'Una' },
  { f: 6283, at: [-0.12, 1.22, -0.55], size: 2.6, az: 4, el: 7, say: 'alaala' },

  // Scene 6: Kitchen Reveal
  { f: 6321, scene: 'kitchen_reveal', at: [0.0, 1.25, -0.65], size: 3.6, az: 0, el: 8 },
  { f: 6680, at: [0.12, 1.30, -0.52], size: 2.9, az: -4, el: 7, say: 'napapagod' },
  { f: 6811, at: [0.05, 1.30, -0.52], size: 2.8, az: -2, el: 7, say: 'sampung' },
  { f: 7141, at: [0.02, 1.12, -0.92], size: 2.0, az: 4, el: 12, say: 'lata' },
  { f: 7365, at: [0.08, 1.25, -0.98], size: 1.05, az: 0, el: 4, say: 'papel' },
  { f: 7793, at: [0.08, 1.25, -0.98], size: 0.85, az: 0, el: 2, say: 'Enteng' },
  { f: 8266, at: [0.58, 1.34, -0.45], size: 2.0, az: -8, el: 6, say: 'napahinto' },
  { f: 8600, at: [-0.45, 1.32, -0.55], size: 2.2, az: 10, el: 7, say: 'ngiti' },
  { f: 8651, at: [-0.45, 1.32, -0.55], size: 2.1, az: 8, el: 7, say: 'makalimutan' },

  // Scene 7: Ending Golden Morning
  { f: 8876, scene: 'ending_golden', at: [0.0, 1.15, -0.68], size: 3.4, az: 0, el: 8 },
  { f: 8945, at: [0.0, 1.15, -0.68], size: 3.3, az: 0, el: 8, say: 'sala' },
  { f: 9166, at: [0.10, 1.18, -0.62], size: 4.4, az: -4, el: 8, say: 'pagmamahal' },
  { f: 9575, at: [0.10, 1.18, -0.62], size: 4.6, az: -4, el: 8, say: 'araw-araw' },
], { total: TOTAL });

export const camAt = FOCUS.cam3d;
export const dofAt = FOCUS.dof;

// ---------- Reactive 3D World State ----------
export const worldAt = (f) => {
  const id = shotAt(f).id;
  if (id === 'barrio_dawn') {
    const doorU = M.smooth(ramp(f, 640, 720));
    return {
      wind: 0.35, gust: 0.08, rain: 0, doorOpen: doorU * 0.85, winOpen: 0.2,
      shutterOpen: 0.15, lightsOn: 1, streetLamps: 1,
      jeep: { x: -45, z: 0.6, dist: 0, engine: 0 },
    };
  }
  if (id === 'flashback_kubo') {
    return {
      wind: 0.55, gust: 0.15, rain: 0, doorOpen: 0.2, winOpen: 0.85,
      shutterOpen: 0.8, lightsOn: 0,
      jeep: { x: -45, z: 0.6, dist: 0, engine: 0 },
    };
  }
  return {
    wind: 0.25, gust: 0, rain: 0, doorOpen: 0, winOpen: 0.5,
    shutterOpen: 0.5, lightsOn: 0,
    jeep: { x: -45, z: 0.6, dist: 0, engine: 0 },
  };
};

// ---------- Actors (3D articulated skeleton + faceTrack + Lip Sync) ----------
let tracks = null;
function getTracks(T) {
  if (tracks) return tracks;
  tracks = {
    lolo: T.faceTrack([
      { f: 0,    mix: { tender: 0.6, tired: 0.25 } },
      { f: 1360, mix: { smile: 0.55, tender: 0.45 } },
      { f: 2230, mix: { tender: 0.7, smile: 0.3 } },
      { f: 3040, mix: { tender: 0.75, smile: 0.35, sadness: 0.15 } },
      { f: 3920, mix: { joy: 0.5, tender: 0.6 } },
      { f: 5246, mix: { tender: 0.75, joy: 0.45 } },
      { f: 5746, mix: { tender: 0.7, sadness: 0.35 } },
      { f: 6625, mix: { tender: 0.6, sadness: 0.25 } },
      { f: 8470, mix: { tender: 0.85, smile: 0.45, relief: 0.25 } },
      { f: 8876, mix: { tender: 0.8, joy: 0.45 } },
    ], { seed: 11 }),
    lola: T.faceTrack([
      { f: 1941, mix: { longing: 0.4, neutral: 0.6 } },
      { f: 2770, mix: { worry: 0.4, surprise: 0.25 } },
      { f: 3770, mix: { joy: 0.65, tender: 0.45 } },
      { f: 5246, mix: { tender: 0.75, joy: 0.45 } },
      { f: 5746, mix: { worry: 0.45, longing: 0.4, sadness: 0.25 } },
      { f: 8876, mix: { tender: 0.8, joy: 0.45 } },
    ], { seed: 22 }),
    mika: T.faceTrack([
      { f: 1941, mix: { sadness: 0.55, longing: 0.35 } },
      { f: 6321, mix: { worry: 0.45, sadness: 0.35 } },
      { f: 8245, mix: { sadness: 0.65, tender: 0.55 }, set: { fx: { tr: 0.85 } } },
      { f: 8876, mix: { tender: 0.75, smile: 0.5 } },
    ], { seed: 33 }),
    tindera: T.faceTrack([{ f: 1341, mix: { joy: 0.55, tender: 0.45 } }], { seed: 44 }),
    loloYoung: T.faceTrack([
      { f: 4066, mix: { tender: 0.7, smile: 0.5 } },
      { f: 5020, mix: { tender: 0.85, smile: 0.4 } },
    ], { seed: 55 }),
    lolaYoung: T.faceTrack([
      { f: 4066, mix: { joy: 0.5, tender: 0.5, kilig: 0.3 } },
      { f: 5020, mix: { tender: 0.75, joy: 0.45 } },
    ], { seed: 66 }),
  };
  return tracks;
}

function makeActor(who, key, x, y, z, s, seed, pose, fl, lipData, T, extra = {}) {
  return {
    key: `${key}-${Math.floor(pose?.f ?? 0)}`,
    fresh: true,
    x, y, z, s,
    draw: (p, ctx) => {
      const o = T.withFace({ seed, pose, ...extra, ...ctx }, fl);
      if (lipData) o.face = talk(o.face, lipData);
      T.romanFront(p, who, o);
    },
  };
}

export const actorsAt = (f, T) => {
  const tr = getTracks(T);
  const id = shotAt(f).id;
  const out = [];

  if (id === 'barrio_dawn') {
    if (f < WALK_DAWN.f0) {
      const stepOutU = M.smooth(ramp(f, 700, 960));
      const lx = lerp(-3.2, -3.1, stepOutU);
      const lz = lerp(-3.6, -1.5, stepOutU);
      const pose = T.pose('stand', { f, seed: 11, yaw: 14, lean: 0.08, L: 'hang', R: f > 790 ? 'hip' : 'hang' });
      out.push(makeActor('lolo', 'lolo', lx, 0, lz, 0.96, 11, pose, tr.lolo(f), null, T, { lightDir: [0.3, 0.7, 0.6] }));
    } else {
      const w = T.walkPath(f, WALK_DAWN);
      out.push(makeActor('lolo', 'lolo', w.x, w.y, w.z, 0.96, 11, w.pose, tr.lolo(f), null, T, { lightDir: [0.3, 0.7, 0.6] }));
    }
    return out;
  }

  if (id === 'bakery') {
    const loloPose = T.pose('stand', { f, seed: 11, yaw: 34, L: 'hang', R: f > 1765 ? 'reach' : 'hip' });
    const tinderaPose = T.pose('stand', { f, seed: 44, yaw: -32, L: f > 1750 ? 'reach' : 'hang', R: 'hang' });
    out.push(makeActor('lolo', 'lolo', -0.58, 0.055, -0.52, 0.96, 11, loloPose, tr.lolo(f), LIPS.lolo?.[f], T));
    out.push(makeActor('tindera', 'tindera', 0.45, 0.055, -1.35, 0.96, 44, tinderaPose, tr.tindera(f), null, T));
    return out;
  }

  if (id === 'sala_morning') {
    const lolaYaw = f < 2760 ? 22 : lerp(22, -26, M.smooth(ramp(f, 2760, 2810)));
    const lolaR = f >= 3705 ? 'cheek' : 'lap';
    const lolaPose = T.pose('sit', { f, seed: 22, seatY: 0.44, yaw: lolaYaw, L: 'lap', R: lolaR });
    out.push(makeActor('lolaPacing', 'lola', -0.92, 0.055, -0.68, 0.95, 22, lolaPose, tr.lola(f), LIPS.lola?.[f], T));

    if (f < WALK_SALA.f0) {
      const pLolo = T.pose('bend', { f, seed: 11, amount: 0.22, yaw: -12, L: 'reach', R: 'reach' });
      out.push(makeActor('lolo', 'lolo', 0.45, 0.055, -1.22, 0.96, 11, pLolo, tr.lolo(f), LIPS.lolo?.[f], T));
    } else if (f <= WALK_SALA.f1) {
      const w = T.walkPath(f, WALK_SALA);
      out.push(makeActor('lolo', 'lolo', w.x, w.y, w.z, 0.96, 11, w.pose, tr.lolo(f), LIPS.lolo?.[f], T));
    } else {
      const pLolo = T.pose('stand', { f, seed: 11, yaw: -34, lean: 0.10, L: 'carry', R: 'carry' });
      out.push(makeActor('lolo', 'lolo', -0.38, 0.055, -0.42, 0.96, 11, pLolo, tr.lolo(f), LIPS.lolo?.[f], T));
    }

    const pMika = T.pose('lean', { f, seed: 33, dir: 1, yaw: -42, L: 'cross', R: 'cross' });
    out.push(makeActor('ateMika', 'mika', 1.12, 0.055, -0.42, 0.96, 33, pMika, tr.mika(f), null, T));
    return out;
  }

  if (id === 'flashback_kubo') {
    const pLolaY = T.pose('sit', { f, seed: 66, seatY: 0.44, yaw: -22, L: 'lap', R: f > 4750 ? 'belly' : 'lap' });
    out.push(makeActor('dalaga', 'lolaYoung', -11.72, 0, -6.22, 0.96, 66, pLolaY, tr.lolaYoung(f), null, T));

    if (f < WALK_FLASHBACK.f0) {
      const pLoloY = T.pose('stand', { f, seed: 55, yaw: 24, L: 'hang', R: 'hip' });
      out.push(makeActor('binata', 'loloYoung', -10.95, 0, -6.05, 1.0, 55, pLoloY, tr.loloYoung(f), null, T));
    } else if (f <= WALK_FLASHBACK.f1) {
      const w = T.walkPath(f, WALK_FLASHBACK);
      out.push(makeActor('binata', 'loloYoung', w.x, w.y, w.z, 1.0, 55, w.pose, tr.loloYoung(f), null, T));
    } else {
      const pLoloY = T.pose('sit', { f, seed: 55, seatY: 0.44, yaw: 24, L: 'lap', R: 'belly' });
      out.push(makeActor('binata', 'loloYoung', -11.05, 0, -6.08, 1.0, 55, pLoloY, tr.loloYoung(f), LIPS.loloYoung?.[f], T));
    }
    return out;
  }

  if (id === 'flashback_decades') {
    const pLoloD = T.pose('sit', { f, seed: 11, seatY: 0.44, yaw: 30, L: 'lap', R: 'belly' });
    const pLolaD = T.pose('sit', { f, seed: 22, seatY: 0.44, yaw: -30, L: 'belly', R: 'lap' });
    out.push(makeActor('lolo', 'lolo', -0.54, 0.055, -0.74, 0.96, 11, pLoloD, tr.lolo(f), null, T));
    out.push(makeActor('lolaPacing', 'lola', 0.54, 0.055, -0.74, 0.95, 22, pLolaD, tr.lola(f), null, T));
    return out;
  }

  if (id === 'memory_fade') {
    const pLola = T.pose('sit', { f, seed: 22, seatY: 0.45, yaw: 14, L: 'lap', R: 'cheek' });
    out.push(makeActor('lolaPacing', 'lola', -0.18, 0.055, -0.46, 0.95, 22, pLola, tr.lola(f), null, T));
    if (f <= WALK_COMFORT.f1) {
      const w = T.walkPath(f, WALK_COMFORT);
      out.push(makeActor('lolo', 'lolo', w.x, w.y, w.z, 0.96, 11, w.pose, tr.lolo(f), null, T));
    } else {
      const pLolo = T.pose('stand', { f, seed: 11, yaw: -24, lean: 0.08, L: 'hang', R: 'reach' });
      out.push(makeActor('lolo', 'lolo', 0.42, 0.055, -0.58, 0.96, 11, pLolo, tr.lolo(f), null, T));
    }
    return out;
  }

  if (id === 'kitchen_reveal') {
    const loloYaw = f < 8470 ? 18 : lerp(18, 42, M.smooth(ramp(f, 8470, 8520)));
    const loloR = f >= 7070 && f < 7260 ? 'reach' : 'belly';
    const pLolo = T.pose('stand', { f, seed: 11, yaw: loloYaw, L: 'hang', R: loloR });
    const pMika = T.pose('stand', { f, seed: 33, yaw: -34, L: 'cross', R: f > 8240 ? 'cheek' : 'cross' });
    out.push(makeActor('lolo', 'lolo', -0.48, 0.055, -0.55, 0.96, 11, pLolo, tr.lolo(f), LIPS.lolo?.[f], T));
    out.push(makeActor('ateMika', 'mika', 0.62, 0.055, -0.45, 0.96, 33, pMika, tr.mika(f), LIPS.mika?.[f], T));
    return out;
  }

  // Scene 7: Ending Golden Morning
  const pLoloEnd = T.pose('sit', { f, seed: 11, seatY: 0.44, yaw: 32, L: 'lap', R: 'belly' });
  const pLolaEnd = T.pose('sit', { f, seed: 22, seatY: 0.44, yaw: -32, L: 'belly', R: 'lap' });
  const pMikaEnd = T.pose('lean', { f, seed: 33, dir: 1, yaw: -28, L: 'cross', R: 'cross' });
  out.push(makeActor('lolo', 'lolo', -0.54, 0.055, -0.74, 0.96, 11, pLoloEnd, tr.lolo(f), null, T));
  out.push(makeActor('lolaPacing', 'lola', 0.54, 0.055, -0.74, 0.95, 22, pLolaEnd, tr.lola(f), null, T));
  out.push(makeActor('ateMika', 'mika', 0.98, 0.055, -0.45, 0.94, 33, pMikaEnd, tr.mika(f), null, T));
  return out;
};

export const fxAt = () => [];

// ---------- Real Recorded Sound Effects (with super-soft wind gain 0.06!) ----------
export const EVENTS = [
  { f: 0,    sound: 'crickets', kind: 'bed', end: 1340, gain: 0.42, what: 'tahimik na madaling-araw sa barangay' },
  { f: 530,  sound: 'rooster',  gain: 0.72, what: 'tilaok ng manok sa madaling-araw' },
  { f: 650,  sound: 'door_wood_creaks', gain: 0.68, what: 'lagitik ng pinto sa ibaba' },
  ...stepFrames(WALK_DAWN).map((f, i) => ({ f, sound: 'footsteps', nth: i, dur: 0.28, gain: 0.52, what: 'hakbang ni Lolo sa kalsada' })),
  ...stepFrames(WALK_SALA).map((f, i) => ({ f, sound: 'footsteps', nth: i, dur: 0.25, gain: 0.44, what: 'marahang lakad ni Lolo sa sala' })),
  { f: 4066, sound: 'chirping_birds', kind: 'bed', end: 5745, gain: 0.38, what: 'umaga sa flashback ng kubo at mga dekada' },
  ...stepFrames(WALK_FLASHBACK).map((f, i) => ({ f, sound: 'footsteps', nth: i, dur: 0.26, gain: 0.44, what: 'hakbang ng batang Lolo' })),
  { f: 5746, sound: 'wind', kind: 'bed', end: 6320, gain: 0.06, what: 'napakahinang hangin sa kuwarto' },
  ...stepFrames(WALK_COMFORT).map((f, i) => ({ f, sound: 'footsteps', nth: i, dur: 0.24, gain: 0.38, what: 'marahang lapit ni Lolo kay Lola' })),
  { f: 7090, sound: 'can_opening', gain: 0.65, what: 'pagbukas ng lumang lata ng tinapay' },
  { f: 8300, sound: 'clock_tick', kind: 'bed', end: 8465, gain: 0.52, what: 'mahinang katok ng orasan sa kusina' },
  { f: 8876, sound: 'chirping_birds', kind: 'bed', end: 9585, gain: 0.40, what: 'gintong umaga sa sala' },
];
