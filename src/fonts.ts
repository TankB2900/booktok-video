import {loadFont as loadGaramond} from '@remotion/google-fonts/EBGaramond';
import {loadFont as loadCinzel} from '@remotion/google-fonts/Cinzel';
import {loadFont as loadBVP} from '@remotion/google-fonts/BeVietnamPro';

export const serif = loadGaramond('normal', {weights: ['500', '700'], subsets: ['latin', 'vietnamese', 'greek-ext', 'greek']}).fontFamily;
export const serifItalic = loadGaramond('italic', {weights: ['500'], subsets: ['latin', 'vietnamese']}).fontFamily;
export const display = loadCinzel('normal', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;
export const sans = loadBVP('normal', {weights: ['600', '800'], subsets: ['latin', 'vietnamese']}).fontFamily;
