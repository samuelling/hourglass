# Hourglass

An hourglass drawn true to size for any length of time, from one second to longer than the universe will last. Live at [linglab.org/hourglass](https://linglab.org/hourglass/).

Drag the ruler to change the time. The glass is drawn at the height it would need, next to things of known size: an ant, a person, the Eiffel Tower, Everest, the Moon, the Sun, the Milky Way.

## Pages

- `index.html`: the hourglass
- `lab.html`: the grain lab, where single grains touch, stick and dry out in humid air

## How the size is set

Every glass uses 0.11 mm sand and a 0.84 mm neck, the sizes used in the one-year hourglass in Nima, Japan. The flow comes from a discrete element simulation of the grains (contacts, friction, rolling resistance, stickiness). It passes about 26,000 grains a second, or 1.5 tonnes a year. Ten times the time needs ten times the sand and 2.15 times the height.

The simulation is about 1.5 times faster than the real Nima glass, which runs a year on about 1 tonne. That makes these glasses at most 15% too tall.

| Limit | Reached at about | Based on |
| --- | --- | --- |
| Ordinary glass walls burst | 320 m | wall pressure with friction on the walls, 10 MPa long-term strength, walls 4% as thick as the bulb's radius |
| Bottom grains crush | 12 km | 30 MPa |
| Ground gives way | 90 km | 250 MPa |
| Flow jams | 18,800 km | Earth's gravity falling with height, the sand's own pull, and grains sticking once they weigh less than about 8% of normal |

Past 18,800 km the page says "Thought experiment" and keeps the simple rule.

## Files

- `js/phys.js`: the size law, wall pressure, gravity at the neck, limits
- `js/stage.js`: places everything for a given height
- `js/view.js`, `js/glsl.js`, `js/atmo.js`, `js/ground.js`, `js/glass.js`: glass, sand, desert, sky
- `js/things.js`, `js/space.js`: size references on the ground and beyond
- `js/grains.js`: playback of the fully simulated one-second glass, 26,200 grains (it emptied in 1.02 s)
- `js/lens.js`, `js/lens-worker.js`: the live view of the neck, running the grain model in WebAssembly
- `sim/`: the simulation code in C, and the cosmic web and nebula scripts

There is no build step. Serve the folder with any static server.

## Credits

Planet, Moon and Earth maps: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0. Star positions: [d3-celestial](https://github.com/ofrohn/d3-celestial), BSD 3-Clause. [three.js](https://threejs.org), MIT. Fonts: Marcellus and Hanken Grotesk, SIL Open Font License.
