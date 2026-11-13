import os
from PIL import Image, ImageDraw

# Map projection constants matching IndonesiaMapCanvas.tsx
MIN_LNG = 94.0
MAX_LNG = 142.0
MIN_LAT = -11.0
MAX_LAT = 6.0

WIDTH = 2000
HEIGHT = 1000

def project(lng, lat):
    x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * WIDTH
    y = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * HEIGHT
    return (x, y)

# Detailed Island Polygons in (lng, lat)
ISLANDS = {
    # 1. Sumatra
    "Sumatera": [
        (95.3, 5.8), (96.0, 5.3), (97.0, 5.2), (97.5, 4.8), (98.3, 4.3),
        (98.7, 3.8), (99.3, 3.3), (99.9, 2.8), (100.5, 2.1), (101.4, 1.3),
        (102.1, 0.7), (103.0, -0.2), (103.8, -0.9), (104.4, -1.6), (105.0, -2.3),
        (105.8, -3.2), (106.1, -4.2), (105.9, -5.2), (105.7, -5.8), (105.0, -5.9),
        (104.5, -5.3), (103.8, -4.8), (103.0, -4.2), (102.4, -3.7), (101.8, -3.0),
        (101.2, -2.4), (100.4, -1.5), (99.8, -0.8), (99.0, 0.1), (98.3, 1.2),
        (97.6, 2.0), (97.0, 2.7), (96.3, 3.4), (95.7, 4.5), (95.2, 5.5),
        (95.3, 5.8)
    ],
    # 2. Java
    "Jawa": [
        (105.2, -5.9), (106.0, -5.9), (106.8, -6.1), (107.5, -6.2), (108.4, -6.4),
        (109.1, -6.8), (109.7, -6.8), (110.4, -6.9), (110.7, -6.6), (111.4, -6.6),
        (112.0, -6.8), (112.6, -6.9), (113.1, -7.2), (113.8, -7.5), (114.4, -7.7),
        (114.6, -8.2), (114.4, -8.7), (113.8, -8.4), (113.1, -8.3), (112.4, -8.3),
        (111.7, -8.2), (111.0, -8.2), (110.4, -8.0), (109.6, -7.7), (108.9, -7.7),
        (108.4, -7.7), (107.7, -7.5), (107.0, -7.2), (106.3, -7.0), (105.8, -6.8),
        (105.2, -6.5), (105.2, -5.9)
    ],
    # 3. Madura
    "Madura": [
        (112.7, -7.0), (113.3, -6.9), (113.9, -6.9), (114.1, -7.1), (113.8, -7.2),
        (113.2, -7.2), (112.7, -7.1), (112.7, -7.0)
    ],
    # 4. Bali
    "Bali": [
        (114.4, -8.1), (115.1, -8.1), (115.5, -8.3), (115.7, -8.6), (115.3, -8.8),
        (115.1, -8.8), (114.9, -8.5), (114.5, -8.3), (114.4, -8.1)
    ],
    # 5. Lombok
    "Lombok": [
        (115.8, -8.3), (116.3, -8.2), (116.7, -8.4), (116.6, -8.8), (116.3, -8.9),
        (115.9, -8.7), (115.8, -8.3)
    ],
    # 6. Sumbawa
    "Sumbawa": [
        (116.8, -8.4), (117.4, -8.3), (118.0, -8.2), (118.6, -8.3), (119.2, -8.5),
        (118.9, -8.8), (118.4, -8.9), (117.7, -9.0), (117.0, -8.9), (116.8, -8.4)
    ],
    # 7. Flores
    "Flores": [
        (119.8, -8.5), (120.5, -8.3), (121.3, -8.4), (122.2, -8.3), (122.9, -8.2),
        (123.0, -8.6), (122.2, -8.7), (121.5, -8.8), (120.7, -8.7), (120.0, -8.7),
        (119.8, -8.5)
    ],
    # 8. Sumba
    "Sumba": [
        (119.0, -9.4), (119.6, -9.3), (120.4, -9.7), (120.9, -10.0), (120.5, -10.3),
        (119.8, -10.0), (119.2, -9.7), (119.0, -9.4)
    ],
    # 9. Timor Barat (Kupang)
    "Timor_Barat": [
        (123.4, -10.3), (123.6, -10.1), (124.0, -9.7), (124.5, -9.3), (125.0, -9.0),
        (125.2, -9.4), (124.8, -9.8), (124.3, -10.1), (123.8, -10.4), (123.4, -10.3)
    ],
    # 10. Kalimantan (Indonesian section)
    "Kalimantan": [
        (108.9, 0.8), (109.3, 1.8), (109.9, 2.1), (111.0, 1.6), (112.5, 1.4),
        (114.0, 1.5), (115.5, 2.5), (116.5, 3.8), (117.5, 4.2), (117.8, 3.5),
        (117.6, 2.7), (118.2, 2.1), (118.8, 1.2), (118.0, 0.5), (117.5, -0.2),
        (117.2, -1.0), (116.8, -1.8), (116.4, -2.8), (116.3, -3.7), (115.6, -4.1),
        (114.8, -3.6), (114.0, -3.4), (113.2, -3.2), (112.4, -3.0), (111.4, -2.8),
        (110.5, -2.4), (109.8, -2.2), (109.2, -1.7), (108.8, -1.0), (108.9, 0.0),
        (108.9, 0.8)
    ],
    # 11. Sulawesi - North Arm (Minahasa / Gorontalo / Manado)
    "Sulawesi_North": [
        (120.8, 0.8), (121.8, 0.9), (122.9, 0.7), (123.8, 0.7), (124.8, 1.4),
        (125.1, 1.7), (124.9, 1.2), (124.2, 0.8), (123.3, 0.4), (122.4, 0.4),
        (121.5, 0.5), (120.8, 0.8)
    ],
    # 12. Sulawesi - Central & West (Palu / Mamuju)
    "Sulawesi_Center": [
        (119.8, -0.8), (120.3, -0.5), (120.8, 0.8), (121.5, 0.5), (121.8, -0.8),
        (121.5, -1.8), (121.0, -2.5), (120.2, -2.8), (119.5, -2.7), (118.8, -2.5),
        (118.9, -1.5), (119.4, -1.0), (119.8, -0.8)
    ],
    # 13. Sulawesi - South Arm (Makassar)
    "Sulawesi_South": [
        (119.5, -2.7), (120.2, -2.8), (120.4, -3.6), (120.5, -4.5), (120.5, -5.4),
        (120.2, -5.7), (119.6, -5.5), (119.4, -5.0), (119.3, -4.0), (119.5, -3.2),
        (119.5, -2.7)
    ],
    # 14. Sulawesi - Southeast Arm (Kendari / Buton)
    "Sulawesi_Southeast": [
        (121.0, -2.5), (121.8, -2.8), (122.5, -3.4), (123.1, -4.0), (123.0, -4.8),
        (122.6, -5.3), (122.0, -4.8), (121.6, -4.2), (121.3, -3.4), (121.0, -2.5)
    ],
    # 15. Sulawesi - East Arm (Banggai / Luwuk)
    "Sulawesi_East": [
        (121.8, -0.8), (122.7, -0.9), (123.4, -1.0), (123.5, -1.6), (122.8, -1.7),
        (122.0, -1.6), (121.5, -1.8), (121.8, -0.8)
    ],
    # 16. Halmahera (Maluku Utara)
    "Halmahera": [
        (127.6, 1.8), (128.0, 2.0), (128.6, 1.6), (128.2, 1.0), (128.5, 0.4),
        (128.7, -0.1), (128.1, -0.4), (127.7, 0.2), (127.3, 0.5), (127.4, 1.2),
        (127.6, 1.8)
    ],
    # 17. Buru
    "Buru": [
        (126.1, -3.2), (126.8, -3.1), (127.2, -3.4), (127.1, -3.8), (126.5, -3.8),
        (126.1, -3.5), (126.1, -3.2)
    ],
    # 18. Seram & Ambon
    "Seram": [
        (128.0, -3.0), (129.0, -2.9), (130.0, -3.1), (130.8, -3.4), (130.5, -3.7),
        (129.5, -3.5), (128.5, -3.4), (128.1, -3.6), (128.0, -3.0)
    ],
    # 19. Papua - Kepala Burung (Sorong / Manokwari)
    "Papua_Vogelkop": [
        (130.8, -1.0), (131.5, -0.7), (132.5, -0.6), (133.5, -0.7), (134.2, -0.9),
        (134.4, -1.6), (133.8, -2.2), (133.1, -2.6), (132.2, -2.7), (131.4, -2.2),
        (130.8, -1.5), (130.8, -1.0)
    ],
    # 20. Papua - Badan Utama (Jayapura / Merauke)
    "Papua_Main": [
        (134.4, -2.3), (135.5, -2.5), (136.8, -2.3), (138.2, -2.0), (139.5, -2.2),
        (140.8, -2.5), (141.0, -3.5), (141.0, -5.0), (141.0, -7.0), (141.0, -8.8),
        (140.5, -8.7), (139.8, -8.2), (138.8, -7.5), (138.0, -6.8), (137.0, -5.8),
        (136.0, -5.2), (135.0, -4.5), (134.2, -3.6), (134.4, -2.3)
    ],
    # 21. Bangka
    "Bangka": [
        (105.2, -1.6), (105.8, -1.5), (106.1, -2.0), (106.0, -2.8), (105.6, -3.0),
        (105.2, -2.4), (105.2, -1.6)
    ],
    # 22. Belitung
    "Belitung": [
        (107.5, -2.6), (108.1, -2.5), (108.3, -3.0), (107.8, -3.2), (107.5, -2.6)
    ],
    # 23. Kepulauan Riau (Batam & Bintan)
    "Kep_Riau": [
        (103.9, 1.2), (104.3, 1.2), (104.5, 0.9), (104.1, 0.8), (103.9, 1.2)
    ]
}

# Tol Laut Maritime Shipping Lanes (Jakarta, Surabaya, Medan, Makassar, etc.)
SEA_LANES = [
    # Tanjung Priok (Jakarta) -> Belawan (Medan)
    [(106.85, -6.21), (103.5, -1.5), (99.8, 2.5), (98.67, 3.60)],
    # Tanjung Priok (Jakarta) -> Tanjung Perak (Surabaya)
    [(106.85, -6.21), (109.5, -6.2), (112.75, -7.26)],
    # Surabaya -> Banjarmasin -> Balikpapan
    [(112.75, -7.26), (114.5, -5.0), (114.59, -3.32), (117.15, -0.50)],
    # Surabaya -> Makassar
    [(112.75, -7.26), (116.0, -6.5), (119.43, -5.15)],
    # Makassar -> Bitung / Manado
    [(119.43, -5.15), (121.5, -3.5), (123.5, 0.0), (124.84, 1.47)],
    # Makassar -> Ambon
    [(119.43, -5.15), (123.0, -4.5), (126.0, -4.2), (128.18, -3.70)],
    # Ambon -> Sorong -> Jayapura
    [(128.18, -3.70), (131.2, -1.8), (131.25, -0.87), (135.5, -1.5), (140.72, -2.54)],
    # Surabaya -> Denpasar -> Kupang
    [(112.75, -7.26), (115.22, -8.67), (118.5, -8.8), (123.59, -10.18)]
]

def generate_png():
    # Crisp canvas matching PeopleOS Magenta tint & Pencil Frame 01
    img = Image.new("RGBA", (WIDTH, HEIGHT), (251, 245, 249, 255)) # #FBF5F9
    draw = ImageDraw.Draw(img)

    # 1. Subtle Sea Depth Shading & Equator line
    eq_y = ((MAX_LAT - 0.0) / (MAX_LAT - MIN_LAT)) * HEIGHT
    # Equator line dashed
    dash_len = 16
    for x in range(0, WIDTH, dash_len * 2):
        draw.line([(x, eq_y), (x + dash_len, eq_y)], fill=(230, 220, 228, 180), width=1)

    # 2. Draw Sea Lanes (Tol Laut Maritim)
    for lane in SEA_LANES:
        pts = [project(lng, lat) for lng, lat in lane]
        for i in range(len(pts) - 1):
            p1, p2 = pts[i], pts[i + 1]
            # Draw dashed line
            dx = p2[0] - p1[0]
            dy = p2[1] - p1[1]
            dist = (dx**2 + dy**2)**0.5
            if dist == 0:
                continue
            steps = int(dist / 14)
            for s in range(0, steps, 2):
                t1 = s / steps
                t2 = min(1.0, (s + 1) / steps)
                x1 = p1[0] + dx * t1
                y1 = p1[1] + dy * t1
                x2 = p1[0] + dx * t2
                y2 = p1[1] + dy * t2
                draw.line([(x1, y1), (x2, y2)], fill=(163, 17, 95, 75), width=2) # Subtle primary magenta accent

    # 3. Draw Coastal Shadows & Landmasses
    for name, coords in ISLANDS.items():
        pixel_pts = [project(lng, lat) for lng, lat in coords]
        
        # Soft outer coastal shadow
        shadow_pts = [(p[0] + 2, p[1] + 3) for p in pixel_pts]
        draw.polygon(shadow_pts, fill=(232, 222, 230, 160))

        # Main island body: Warm clean cartographic tone
        draw.polygon(pixel_pts, fill=(230, 221, 227, 255), outline=(206, 196, 205, 255))
        
        # Inner relief accent
        inner_pts = [(p[0] * 0.98 + (WIDTH/2)*0.02, p[1] * 0.98 + (HEIGHT/2)*0.02) for p in pixel_pts]
        draw.polygon(pixel_pts, outline=(196, 185, 195, 255), width=2)

    os.makedirs("public/images", exist_ok=True)
    img.save("public/indonesia_map.png", "PNG")
    img.save("public/images/indonesia_map.png", "PNG")
    print(f"Generated public/indonesia_map.png ({WIDTH}x{HEIGHT})")

def generate_svg():
    svg_parts = []
    svg_parts.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" width="100%" height="100%">')
    svg_parts.append(f'  <defs>')
    svg_parts.append(f'    <filter id="softShadow" x="-5%" y="-5%" width="110%" height="110%">')
    svg_parts.append(f'      <feDropShadow dx="1" dy="2" stdDeviation="3" flood-color="#A3115F" flood-opacity="0.08" />')
    svg_parts.append(f'    </filter>')
    svg_parts.append(f'    <linearGradient id="islandFill" x1="0%" y1="0%" x2="100%" y2="100%">')
    svg_parts.append(f'      <stop offset="0%" stop-color="#EAE1E8" />')
    svg_parts.append(f'      <stop offset="100%" stop-color="#DFD5DC" />')
    svg_parts.append(f'    </linearGradient>')
    svg_parts.append(f'  </defs>')
    
    # Background
    svg_parts.append(f'  <rect width="{WIDTH}" height="{HEIGHT}" fill="#FBF5F9" />')

    # Equator Line
    eq_y = ((MAX_LAT - 0.0) / (MAX_LAT - MIN_LAT)) * HEIGHT
    svg_parts.append(f'  <line x1="0" y1="{eq_y:.1f}" x2="{WIDTH}" y2="{eq_y:.1f}" stroke="#E6DCE4" stroke-width="1.5" stroke-dasharray="8 8" />')
    svg_parts.append(f'  <text x="30" y="{eq_y - 6:.1f}" fill="#9CA3AF" font-family="Montserrat, sans-serif" font-size="11" font-weight="600" opacity="0.6">KHATULISTIWA (0° LINTANG)</text>')

    # Sea Lanes
    for lane in SEA_LANES:
        pts = [project(lng, lat) for lng, lat in lane]
        path_str = f"M {pts[0][0]:.1f} {pts[0][1]:.1f} " + " ".join([f"L {p[0]:.1f} {p[1]:.1f}" for p in pts[1:]])
        svg_parts.append(f'  <path d="{path_str}" fill="none" stroke="#A3115F" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.35" />')

    # Islands
    for name, coords in ISLANDS.items():
        pts = [project(lng, lat) for lng, lat in coords]
        path_str = f"M {pts[0][0]:.1f} {pts[0][1]:.1f} " + " ".join([f"L {p[0]:.1f} {p[1]:.1f}" for p in pts[1:]]) + " Z"
        svg_parts.append(f'  <path id="{name}" d="{path_str}" fill="url(#islandFill)" stroke="#CEC4CD" stroke-width="1.5" filter="url(#softShadow)" />')

    svg_parts.append('</svg>')

    with open("public/images/indonesia_map.svg", "w") as f:
        f.write("\n".join(svg_parts))
    print("Generated public/images/indonesia_map.svg")

if __name__ == "__main__":
    generate_png()
    generate_svg()
