// Twelve invented boxers, from the easiest night to the hardest.
const B = (first, nick, last, style, power, speed, chin, wind, reach, look, from, line) => ({ first, nick, last, style, power, speed, chin, wind, reach, look, from, line, name: `${first} ${last}` });
export const BOXERS = [
  B('Mickey', 'Day Shift', 'Dolan', 'balanced', 58, 56, 60, 58, 60, { skin: 0, hair: 'short', hue: '#b4552a', trunks: '#3f7a4a', trim: '#f2ead2', gloves: '#c8322a' }, 'the docks', 'Boxes on his lunch break.'),
  B('Benny', 'Bus Stop', 'Ruiz', 'bully', 66, 54, 64, 55, 56, { skin: 1, hair: 'curly', hue: '#2a1d1c', beard: 'moustache', trunks: '#e2a82c', trim: '#7a2a1c', gloves: '#7a2a1c' }, 'the 42 line', 'Always early, always waiting.'),
  B('Otis', 'Sunday Best', 'Freeman', 'slick', 58, 70, 60, 66, 70, { skin: 3, hair: 'flat', hue: '#1d1416', trunks: '#f0ead8', trim: '#2c4fa8', gloves: '#2c4fa8' }, 'the choir', 'You will not touch his face.'),
  B('Ivo', 'The Fridge', 'Marek', 'bully', 78, 52, 78, 56, 62, { skin: 0, hair: 'bald', beard: 'full', hue: '#6a4a2c', trunks: '#23232b', trim: '#e6e6ee', gloves: '#e2a82c' }, 'cold storage', 'Cold, heavy, hard to move.'),
  B('Tommy', 'Two Phones', 'Vega', 'balanced', 72, 70, 66, 68, 68, { skin: 1, hair: 'mohawk', hue: '#d8b13a', trunks: '#8a2f8f', trim: '#f0c93a', gloves: '#8a2f8f' }, 'the back office', 'Somebody is always calling.'),
  B('Cal', 'Slow Rain', 'Whitlock', 'slick', 66, 82, 68, 80, 78, { skin: 2, hair: 'braids', hue: '#1d1416', trunks: '#1f6f86', trim: '#d6f0ea', gloves: '#1f6f86' }, 'the coast', 'It does not stop. It wears you down.'),
  B('Bruno', 'Wrecking Hour', 'Salt', 'bully', 88, 62, 80, 66, 66, { skin: 0, hair: 'short', beard: 'full', hue: '#1d1416', trunks: '#c8322a', trim: '#23232b', gloves: '#23232b' }, 'the quarry', 'Eight of his last nine ended early.'),
  B('Desmond', 'The Tailor', 'Achebe', 'balanced', 80, 80, 78, 80, 80, { skin: 3, hair: 'short', beard: 'moustache', hue: '#1d1416', trunks: '#23232b', trim: '#e2a82c', gloves: '#c8322a' }, 'the shop on Fifth', 'Measures you first, then cuts.'),
  B('Lev', 'Quiet Please', 'Orlov', 'slick', 78, 90, 76, 88, 86, { skin: 0, hair: 'flat', hue: '#cfc6b2', trunks: '#2c4fa8', trim: '#f0ead8', gloves: '#f0ead8' }, 'the library', 'Has not said a word since March.'),
  B('Gus', 'Closing Time', 'Moreau', 'bully', 95, 76, 92, 82, 78, { skin: 2, hair: 'bald', beard: 'full', hue: '#1d1416', trunks: '#e2a82c', trim: '#23232b', gloves: '#c8322a' }, 'the last bar open', 'The champion. Everybody goes home.'),
  B('Pete', 'Paper Route', 'Lindqvist', 'slick', 60, 74, 56, 74, 72, { skin: 0, hair: 'curly', hue: '#c8742c', trunks: '#d86a8a', trim: '#f0ead8', gloves: '#1f6f86' }, 'the suburbs', 'Up at five every day of his life.'),
  B('Hector', 'Old Money', 'Prado', 'balanced', 82, 62, 84, 60, 74, { skin: 1, hair: 'flat', beard: 'moustache', hue: '#b9b4ac', trunks: '#5a1f2a', trim: '#e2c46a', gloves: '#5a1f2a' }, 'the old gym', 'Forty-one. Still hits like twenty.'),
];
export const LADDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
export const SKINS = ['#eebc92', '#c78a5c', '#91583a', '#613c2c'];
export const INKS = ['#c8322a', '#2c4fa8', '#3f7a4a', '#e2a82c', '#8a2f8f', '#1f6f86', '#23232b', '#f0ead8'], HAIRS = ['short', 'curly', 'flat', 'bald', 'mohawk', 'braids'], HUES = ['#1d1416', '#6a4a2c', '#c8742c', '#d8b13a', '#b9b4ac'], BEARDS = ['', 'moustache', 'full'];
export const FIRSTS = ['Sal', 'Joey', 'Ray', 'Max', 'Eddie', 'Lou', 'Nico', 'Frank', 'Teo', 'Walt'], LASTS = ['Costa', 'Barker', 'Quinn', 'Moss', 'Duarte', 'Hale', 'Novak', 'Reyes', 'Stone', 'Lima'], NICKS = ['Big Gloves', 'Left Field', 'Late Bus', 'Second Coat', 'Loose Change', 'Last Call', 'Good Manners', 'Hard Water'];
