"use client";

import { motion, useReducedMotion } from "motion/react";

const TILES = [
  { k: "01", title: "Front lane", body: "A sample plan. Garage toward the street. About 1,600 sq ft." },
  { k: "02", title: "Rear lane", body: "A sample plan. The lane hides the cars. About 1,800 sq ft." },
  { k: "03", title: "Corner home", body: "A sample plan with an extra window. About 2,000 sq ft." },
  { k: "04", title: "From $489,000", body: "A sample price, not an offering. Real prices would come from the builder." },
  { k: "05", title: "A park nearby", body: "The neighbourhood details are generic on purpose." },
  { k: "06", title: "Three storeys", body: "Open main floor in the sample. Layouts are not final drawings." },
];

/** Six plan tiles that rise in as the block enters. Sample only. */
export function TownhomeTiles() {
  const reduce = useReducedMotion();

  return (
    <section className="relative z-10 mx-auto w-full max-w-5xl px-4 py-16 sm:px-6" aria-label="Sample plans">
      <p className="m-0 mb-3 text-xs font-bold uppercase tracking-[0.18em] text-pole-red">Sample plans</p>
      <h2 className="section-title mb-8">Six tiles. None of them are a real home.</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map((tile, index) => (
          <motion.article
            key={tile.k}
            className="realty-tile"
            initial={reduce ? false : { opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="realty-tile-k">{tile.k}</span>
            <h3>{tile.title}</h3>
            <p>{tile.body}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
