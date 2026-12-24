# Hourglass

A 3D physics simulation of wet sand, in one HTML file. Live at https://linglab.org/hourglass/

Three scenes: a single quartz grain on a surface, a sandcastle, and an hourglass that clogs as the air gets humid.

- **Single grain:** faceted rigid body with contact, stick-slip friction, drag, buoyancy, and a water bridge drawn from a circular-arc meniscus.
- **Many grains:** discrete element method. Spherical contacts with rolling resistance, and a separate water bridge for every touching pair.
- **Moisture:** Kelvin condensation limited by surface roughness, then liquid film, then flooding.
- **Other forces:** van der Waals, static charge (single grain only), wind, tilt, shaking.

Known simplifications are listed in the Workshop tab. Condensation is sped up, contact stiffness is softened, and surface values are typical rather than measured.

Uses three.js r160 from jsDelivr. No build step.
