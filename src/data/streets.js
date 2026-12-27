// The street grid. The 3D world and the map are both drawn from these numbers.
export const XS = [-104, -52, 0, 52, 104]
export const ZS = [-92, -46, 0, 46]
export const PIER = { x0: 37, x1: 41, z0: 57.5, z1: 113 }

// Places on the map. x and z are the spot in front of the door.
export const PLACES = {
  studio: { name: 'Cwd.studio', letter: 'C', colour: '#ff9e08', x: 18.4, z: 38.6 },
  home: { name: 'My place', letter: 'M', colour: '#6d28d9', x: -81, z: 34.2 },
  gym: { name: 'Beach gym', letter: 'G', colour: '#e9b32f', x: -11, z: 70 },
  cafe: { name: 'Frappe & Co', letter: 'F', colour: '#c9543a', x: 35.4, z: 38.8 },
  hospital: { name: 'Hospital', letter: 'H', colour: '#1f8f8a', x: -26, z: -2.9 },
  plaza: { name: 'Duck square', letter: 'D', colour: '#d9a500', x: -26, z: 30.2 },
  sitetest: { name: 'Sitetest', letter: 'S', colour: '#8d8478', x: 14.5, z: -5.2 },
  pier: { name: 'The pier', letter: 'P', colour: '#3e78a8', x: 39, z: 107 },
}
