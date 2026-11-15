# Map data sources

Approved by Sam on 2026-11-15. Simplified for video with mapshaper 0.6.102
(outline 1.5 %, states 0.8 %, Maharashtra 3 %, coordinates rounded to
0.001°, about 100 m). Simplification only smooths small details; no
boundary was added, moved or redrawn. Polygon rings were then reversed to
the clockwise order d3-geo expects (orientation only, same coordinates).

Sanity check after processing (d3 spherical area, R = 6371 km):
India outline ≈ 3.28 million km² (official incl. claimed territory:
3,287,263 km²); Maharashtra ≈ 308,000 km² (official: 307,713 km²).

| File | Source | Licence |
|---|---|---|
| `india-outline.geojson` | DataMeet, [`Country/india-composite.geojson`](https://github.com/datameet/maps/blob/master/Country/india-composite.geojson): "in accordance with the Official boundary of India as per the Survey of India", compiled from LSIB (U.S. Dept. of State), Alhasan Systems (Pakistan admin data) and Natural Earth disputed areas | CC0 |
| `india-states.geojson` | DataMeet, [`States/Admin2.shp`](https://github.com/datameet/maps/tree/master/States) (36 states / UTs, field `ST_NM`) | CC BY 4.0 (repository default) |
| `maharashtra.geojson` | Same as above, feature `ST_NM == "Maharashtra"` | CC BY 4.0 |

Attribution (CC BY 4.0): *India state boundaries by DataMeet India community
(https://github.com/datameet/maps), CC BY 4.0.*

SHA-256 of the downloaded originals (master branch, 2026-11-15):

- `india-composite.geojson` 5e44c39b18aa8fe57267d8018fa4ad4a10eaa3aa4cb7cb7382a1813ef8eb8c53
- `Admin2.shp` b61ebc11a7487ce1c340d55fc9d0c1a2b63af1f73191fef691c11693c726130d
- `Admin2.dbf` 4ec2f9b83263c85781bc9abf0d281d441b5e02377be124bda6b5d87bd9dc4ccd

Limitation: these could not be checked against the Survey of India website
from the build environment (blocked). Compare the rendered map with SOI's
official political map of India before publishing.
