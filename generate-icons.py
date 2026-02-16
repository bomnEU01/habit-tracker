#!/usr/bin/env python3
"""
Generate app icons for the Habit Tracker PWA
This creates placeholder icons in various sizes required for iOS and Android
"""

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    print("PIL not installed. Installing Pillow...")
    import subprocess
    import sys
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    from PIL import Image, ImageDraw, ImageFont

import os

# Icon sizes needed for PWA
ICON_SIZES = [72, 96, 128, 144, 152, 192, 384, 512]

# Colors
BG_COLOR = "#4CAF50"  # Primary green color
TEXT_COLOR = "#FFFFFF"

def create_icon(size):
    """Create a single icon of given size"""
    # Create image with rounded corners
    img = Image.new('RGBA', (size, size), BG_COLOR)
    draw = ImageDraw.Draw(img)
    
    # Add emoji/symbol
    emoji = "✓"
    
    # Try to use a font, fallback to default
    try:
        font_size = int(size * 0.6)
        font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Unicode.ttf", font_size)
    except:
        font = ImageFont.load_default()
    
    # Draw text centered
    bbox = draw.textbbox((0, 0), emoji, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    x = (size - text_width) // 2
    y = (size - text_height) // 2 - bbox[1]
    
    draw.text((x, y), emoji, fill=TEXT_COLOR, font=font)
    
    return img

def main():
    # Create icons directory
    icons_dir = os.path.join(os.path.dirname(__file__), 'assets', 'icons')
    os.makedirs(icons_dir, exist_ok=True)
    
    print("Generating app icons...")
    
    for size in ICON_SIZES:
        icon = create_icon(size)
        filename = f"icon-{size}.png"
        filepath = os.path.join(icons_dir, filename)
        icon.save(filepath, 'PNG')
        print(f"✓ Created {filename}")
    
    print(f"\n✅ All icons generated successfully in {icons_dir}")
    print("\nFor better icons, consider:")
    print("1. Using a professional design tool (Figma, Sketch, etc.)")
    print("2. Using an online PWA icon generator")
    print("3. Hiring a designer for a custom icon")

if __name__ == '__main__':
    main()
