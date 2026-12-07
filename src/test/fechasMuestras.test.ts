import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PORTFOLIO_ITEMS } from "../data/portfolioData";

/**
 * LAS MUESTRAS NO CADUCAN
 * ========================
 * Una demo con la fecha escrita a mano (`new Date("2026-11-14…")`, «14 de
 * noviembre de 2026», un sello de calendario fijo…) se vuelve vieja el día que
 * pasa: su cuenta regresiva marca ceros y parece rota. Toda fecha de una
 * muestra sale de `fechaDeMuestra` (src/utils/fechaMuestra.ts), calculada a
 * partir de hoy, como hace Studio con sus modelos.
 *
 * Esta prueba lee el código de cada demo y exige que no quede NINGÚN año
 * escrito a mano: ni en un texto, ni en una fecha, ni en un enlace de calendario.
 */

const DIR = join(process.cwd(), "src/demos");
const demos = readdirSync(DIR).filter((f) => f.endsWith("Demo.tsx"));

/** El código sin comentarios: un año en un comentario no se ve y no caduca. */
function codigo(file: string): string {
  return readFileSync(join(DIR, file), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

describe("fechas de las muestras", () => {
  it("hay una demo por cada muestra del catálogo", () => {
    expect(demos).toHaveLength(PORTFOLIO_ITEMS.length);
  });

  it("ninguna demo trae un año escrito a mano (2025–2039)", () => {
    const infractores: string[] = [];
    for (const file of demos) {
      const lineas = codigo(file).split("\n");
      lineas.forEach((linea, i) => {
        const m = linea.match(/\b20(2[5-9]|3[0-9])\b/);
        if (m) infractores.push(`${file}:${i + 1}: «${m[0]}» → ${linea.trim().slice(0, 90)}`);
      });
    }
    expect(infractores, `fechas fijas que caducan:\n${infractores.join("\n")}`).toEqual([]);
  });

  it("ninguna demo trae un sello de calendario fijo (20261114T…)", () => {
    const infractores = demos.filter((file) => /\b20\d{6}T\d{4,6}Z?\b/.test(codigo(file)));
    expect(infractores, `sellos de calendario escritos a mano: ${infractores.join(", ")}`).toEqual([]);
  });

  it("toda demo calcula su fecha con fechaDeMuestra", () => {
    const sin = demos.filter((file) => !/fechaDeMuestra\s*\(/.test(codigo(file)));
    expect(sin, `no usan fechaDeMuestra: ${sin.join(", ")}`).toEqual([]);
  });

  it("los títulos del catálogo no llevan año (caducarían igual)", () => {
    for (const item of PORTFOLIO_ITEMS) {
      expect(item.title, item.slug).not.toMatch(/\b20(2[5-9]|3[0-9])\b/);
    }
  });
});
