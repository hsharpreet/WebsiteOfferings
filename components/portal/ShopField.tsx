/**
 * Photo wall behind the homepage glass. Eight shop photographs, tiled so
 * the page reads as one picture of the businesses Bookfront is for.
 *
 * Undo the pictures only: remove <ShopField /> and the backdrop-clear class
 * in app/page.tsx. The scroll motion stays. The page as it was before this
 * layer is saved at app/portal-home_motion_backup.tsx (not a route).
 *
 * Sources (Unsplash): 1503951914875 barber, 1621605815971 tools,
 * 1604654894610 nails, 1610992015732 polish, 1560066984 salon,
 * 1521590832167 chairs, 1629909613654 clinic, 1607860108855 detail.
 */
const PHOTOS = [
  "/portal/barber.jpg",
  "/portal/nails.jpg",
  "/portal/detail.jpg",
  "/portal/clinic.jpg",
  "/portal/salon.jpg",
  "/portal/polish.jpg",
  "/portal/clippers.jpg",
  "/portal/chair.jpg",
];

export function ShopField() {
  const cells = [...PHOTOS, ...PHOTOS];

  return (
    <div className="portal-field" aria-hidden>
      <div className="portal-field-mosaic">
        {cells.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className="portal-field-cell"
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
      </div>
      <div className="portal-field-scrim" />
    </div>
  );
}
