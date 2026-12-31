// Фильм «Под рекой» 16:9. Fin-fluss
import { film16 } from "./rahmen16";
import { ZAHL } from "./kurzkit";
import { F1 } from "./fluss1";
import { F2 } from "./fluss2";
import { F3 } from "./fluss3";
import { F4 } from "./fluss4";
import { VOICE } from "./fluss_voice";
export const FLUSS = film16(ZAHL(VOICE.words as any[], { neunzehnhundertsechzehn: "1916", hundertzehn: "110" }), [...F1, ...F2, ...F3, ...F4], ["Fontäne", "Gummistiefeln", "Tunnel", "Mabey", "überlebt", "Fluss", "Wasser", "Schlamm", "U-Bahn", "Strand", "aufgepumpt", "Basketball", "Armdrücken", "dazwischen"], 28500);
