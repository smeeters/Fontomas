const PATHS = {
  font: 'M3 19l5-13 5 13M5 15h6M15 19v-6a3 3 0 016 0v6M15 16h6',
  weight: 'M6 5h7a3.5 3.5 0 010 7H6zM6 12h8a3.5 3.5 0 010 7H6z',
  size: 'M4 7V5h11v2M9.5 5v14M17 12h5M19.5 12v7',
  line: 'M11 6h10M11 12h10M11 18h10M5 5v14M3 7l2-2 2 2M3 17l2 2 2-2',
  letter: 'M3 5v14M21 5v14M8 17l4-10 4 10M9.5 14h5',
  pen: 'M4 20l4-1L20 7l-3-3L5 16z',
  warn: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  down: 'M6 9l6 6 6-6',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5',
  up: 'M12 19V5M6 11l6-6 6 6'
};
export const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;
