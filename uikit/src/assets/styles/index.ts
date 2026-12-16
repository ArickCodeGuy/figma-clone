// Only the base styles and the solid font: `KIcon` renders `fa-solid` icons.
// `@fortawesome/fontawesome-free` is external in the library build (vite.config.ts), so these
// imports stay in `dist/index.js` and the app's bundler emits the font as its own cacheable file
// instead of base64 inside `dist/index.css`
export {} from '@fortawesome/fontawesome-free/css/fontawesome.min.css';
export {} from '@fortawesome/fontawesome-free/css/solid.min.css';

export {} from './_vars.scss';
export {} from './styles.scss';
