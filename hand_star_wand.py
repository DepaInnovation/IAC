"""
Hand-Tracking Magical Star Wand (OpenCV + MediaPipe HandLandmarker)

Gestures:
- Index Finger Up (Pointing): Draws glowing stars & constellation lines following your fingertip.
- Open Palm (All fingers open): Transforms all drawn stars into streaking shooting stars!
- Fist / Other: Pauses drawing so you can reposition your hand.

Controls:
- [B] Toggle camera background blend vs pure night sky
- [C] Clear all stars
- [Q] or [ESC] Quit
"""

import math
import os
import random
import time
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision as mp_vision

MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "hand_landmarker.task")


def dist(p1, p2):
    return math.hypot(p1.x - p2.x, p1.y - p2.y)


def detect_gesture(landmarks):
    """
    Classify hand gesture from 21 MediaPipe hand landmarks:
    - 'POINT': Index finger extended, middle/ring/pinky curled
    - 'OPEN': 4 or 5 fingers extended (open palm)
    - 'IDLE': Otherwise (fist or transitional)
    """
    wrist = landmarks[0]

    index_up = dist(wrist, landmarks[8]) > dist(wrist, landmarks[6]) * 1.12
    middle_up = dist(wrist, landmarks[12]) > dist(wrist, landmarks[10]) * 1.12
    ring_up = dist(wrist, landmarks[16]) > dist(wrist, landmarks[14]) * 1.12
    pinky_up = dist(wrist, landmarks[20]) > dist(wrist, landmarks[18]) * 1.12

    extended_count = sum([index_up, middle_up, ring_up, pinky_up])

    if index_up and not middle_up and not ring_up and not pinky_up:
        return "POINT"
    if extended_count >= 4:
        return "OPEN"
    return "IDLE"


def draw_glow_star(canvas, x, y, radius, color, alpha=1.0):
    ix, iy = int(x), int(y)
    h, w = canvas.shape[:2]
    if ix < -20 or iy < -20 or ix >= w + 20 or iy >= h + 20:
        return

    # Soft halo
    overlay = canvas.copy()
    cv2.circle(overlay, (ix, iy), int(radius * 3.2), color, -1, cv2.LINE_AA)
    cv2.addWeighted(overlay, 0.22 * alpha, canvas, 1.0 - 0.22 * alpha, 0, canvas)

    # Crisp white core + 4-point star flare
    cv2.circle(canvas, (ix, iy), max(1, int(radius * 0.85)), (255, 255, 255), -1, cv2.LINE_AA)
    flare = int(radius * 2.6)
    cv2.line(canvas, (ix - flare, iy), (ix + flare, iy), (255, 255, 255), 1, cv2.LINE_AA)
    cv2.line(canvas, (ix, iy - flare), (ix, iy + flare), (255, 255, 255), 1, cv2.LINE_AA)


def main():
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(f"Hand landmarker model not found at: {MODEL_PATH}")

    base_options = mp_python.BaseOptions(model_asset_path=MODEL_PATH)
    options = mp_vision.HandLandmarkerOptions(
        base_options=base_options,
        running_mode=mp_vision.RunningMode.VIDEO,
        num_hands=1,
        min_hand_detection_confidence=0.6,
        min_hand_presence_confidence=0.6,
        min_tracking_confidence=0.6,
    )
    landmarker = mp_vision.HandLandmarker.create_from_options(options)

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        raise RuntimeError("Could not open webcam (index 0).")

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)

    # State
    show_camera = True
    stars = []            # list of dicts: {x, y, r, color, phase}
    edges = []            # list of (idx1, idx2)
    last_star_idx = None
    sparkles = []         # wand stardust particles
    shooting_stars = []   # released stars streaking away
    bg_stars = None
    prev_gesture = "IDLE"
    smooth_x, smooth_y = None, None
    start_time = time.time()

    palette = [
        (255, 245, 220),  # celestial warm white (BGR)
        (255, 225, 160),  # ice blue
        (170, 230, 255),  # solar gold
        (255, 200, 235),  # soft violet
    ]

    window_name = "Star Wand - Hand Tracking"
    cv2.namedWindow(window_name, cv2.WINDOW_NORMAL)

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        frame = cv2.flip(frame, 1)
        h, w = frame.shape[:2]

        if bg_stars is None:
            bg_stars = [
                (random.randint(0, w - 1), random.randint(0, h - 1), random.uniform(0.5, 1.8), random.uniform(0, 6.28))
                for _ in range(130)
            ]

        # Run MediaPipe HandLandmarker
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        timestamp_ms = int((time.time() - start_time) * 1000)
        result = landmarker.detect_for_video(mp_image, timestamp_ms)

        gesture = "IDLE"
        tip_px = None

        if result.hand_landmarks:
            lm = result.hand_landmarks[0]
            gesture = detect_gesture(lm)

            # Smoothed index fingertip position
            raw_x = lm[8].x * w
            raw_y = lm[8].y * h
            if smooth_x is None:
                smooth_x, smooth_y = raw_x, raw_y
            else:
                smooth_x = smooth_x * 0.65 + raw_x * 0.35
                smooth_y = smooth_y * 0.65 + raw_y * 0.35
            tip_px = (smooth_x, smooth_y)
        else:
            smooth_x, smooth_y = None, None

        # Gesture transitions & actions
        if gesture == "POINT" and tip_px is not None:
            tx, ty = tip_px
            # Emit wand stardust
            for _ in range(3):
                ang = random.uniform(0, math.pi * 2)
                spd = random.uniform(0.5, 2.2)
                sparkles.append({
                    "x": tx,
                    "y": ty,
                    "vx": math.cos(ang) * spd,
                    "vy": math.sin(ang) * spd - 0.3,
                    "alpha": 1.0,
                    "size": random.uniform(1.5, 3.5),
                    "color": random.choice(palette),
                })

            # Place new constellation star when finger moves enough distance
            should_place = False
            if last_star_idx is None:
                should_place = True
            else:
                prev_s = stars[last_star_idx]
                if math.hypot(tx - prev_s["x"], ty - prev_s["y"]) >= 52:
                    should_place = True

            if should_place:
                new_idx = len(stars)
                stars.append({
                    "x": tx,
                    "y": ty,
                    "r": random.uniform(3.2, 5.2),
                    "color": random.choice(palette),
                    "phase": random.uniform(0, 6.28),
                })
                if last_star_idx is not None:
                    edges.append((last_star_idx, new_idx))
                last_star_idx = new_idx

                # Burst sparkles on new star
                for _ in range(10):
                    ang = random.uniform(0, math.pi * 2)
                    spd = random.uniform(1.2, 4.2)
                    sparkles.append({
                        "x": tx,
                        "y": ty,
                        "vx": math.cos(ang) * spd,
                        "vy": math.sin(ang) * spd,
                        "alpha": 1.0,
                        "size": random.uniform(2.0, 4.5),
                        "color": (255, 255, 255),
                    })

        elif gesture == "OPEN":
            # Open palm releases all drawn stars into shooting stars!
            if stars:
                for s in stars:
                    ang = random.uniform(-0.65, -0.15) * math.pi  # streaking diagonally across sky
                    speed = random.uniform(14.0, 26.0)
                    shooting_stars.append({
                        "x": s["x"],
                        "y": s["y"],
                        "vx": math.cos(ang) * speed * random.choice([-1, 1]),
                        "vy": -abs(math.sin(ang)) * speed * 0.65 + random.uniform(2.0, 6.0),
                        "trail": [(s["x"], s["y"])],
                        "alpha": 1.0,
                        "color": s["color"],
                        "r": s["r"],
                    })
                stars.clear()
                edges.clear()
                last_star_idx = None
        else:
            # Break constellation chain when not pointing
            if prev_gesture == "POINT":
                last_star_idx = None

        prev_gesture = gesture

        # Build night sky canvas
        night_sky = np.full((h, w, 3), (12, 8, 5), dtype=np.uint8)
        if show_camera:
            # Dark moody camera blend so hand remains subtly visible
            canvas = cv2.addWeighted(frame, 0.28, night_sky, 0.72, 0)
        else:
            canvas = night_sky

        # Ambient background twinkling stars
        t_now = time.time() - start_time
        for bx, by, br, ph in bg_stars:
            tw = int(110 + 90 * math.sin(t_now * 2.2 + ph))
            cv2.circle(canvas, (bx, by), max(1, int(br)), (tw, tw, tw), -1, cv2.LINE_AA)

        # Draw constellation edges
        for i1, i2 in edges:
            s1, s2 = stars[i1], stars[i2]
            cv2.line(
                canvas,
                (int(s1["x"]), int(s1["y"])),
                (int(s2["x"]), int(s2["y"])),
                (235, 210, 175),
                1,
                cv2.LINE_AA,
            )

        # Draw placed stars
        for s in stars:
            s["phase"] += 0.08
            pulse = 0.85 + 0.15 * math.sin(s["phase"])
            draw_glow_star(canvas, s["x"], s["y"], s["r"] * pulse, s["color"], 1.0)

        # Update & draw shooting stars
        for st in shooting_stars[:]:
            st["x"] += st["vx"]
            st["y"] += st["vy"]
            st["trail"].append((st["x"], st["y"]))
            if len(st["trail"]) > 18:
                st["trail"].pop(0)
            st["alpha"] -= 0.022

            if st["alpha"] <= 0 or st["x"] < -150 or st["x"] > w + 150 or st["y"] < -150 or st["y"] > h + 150:
                shooting_stars.remove(st)
                continue

            pts = st["trail"]
            for idx in range(1, len(pts)):
                frac = (idx / len(pts)) * st["alpha"]
                col = tuple(int(c * frac) for c in st["color"])
                thickness = max(1, int(3 * frac))
                cv2.line(
                    canvas,
                    (int(pts[idx - 1][0]), int(pts[idx - 1][1])),
                    (int(pts[idx][0]), int(pts[idx][1])),
                    col,
                    thickness,
                    cv2.LINE_AA,
                )
            draw_glow_star(canvas, st["x"], st["y"], st["r"] * 1.1, st["color"], max(0.0, st["alpha"]))

        # Update & draw wand sparkles
        for sp in sparkles[:]:
            sp["x"] += sp["vx"]
            sp["y"] += sp["vy"]
            sp["alpha"] -= 0.045
            if sp["alpha"] <= 0:
                sparkles.remove(sp)
                continue
            col = tuple(int(c * sp["alpha"]) for c in sp["color"])
            cv2.circle(canvas, (int(sp["x"]), int(sp["y"])), max(1, int(sp["size"])), col, -1, cv2.LINE_AA)

        # Draw wand cursor at index tip
        if tip_px is not None:
            cursor_col = (180, 255, 190) if gesture == "POINT" else (180, 220, 255)
            draw_glow_star(canvas, tip_px[0], tip_px[1], 3.2, cursor_col, 0.95)

        # Minimal HUD
        status_label = {
            "POINT": "GESTURE: INDEX FINGER (DRAWING STARS)",
            "OPEN": "GESTURE: OPEN PALM (SHOOTING STARS!)",
            "IDLE": "GESTURE: READY (POINT TO DRAW / OPEN PALM TO LAUNCH)",
        }[gesture]
        cv2.putText(canvas, status_label, (24, 38), cv2.FONT_HERSHEY_SIMPLEX, 0.62, (235, 240, 250), 1, cv2.LINE_AA)
        cv2.putText(
            canvas,
            f"Stars: {len(stars)}  |  [B] Camera Blend  [C] Clear  [Q] Quit",
            (24, h - 24),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.52,
            (165, 175, 195),
            1,
            cv2.LINE_AA,
        )

        cv2.imshow(window_name, canvas)
        key = cv2.waitKey(1) & 0xFF
        if key in (ord("q"), 27):
            break
        elif key == ord("c"):
            stars.clear()
            edges.clear()
            shooting_stars.clear()
            last_star_idx = None
        elif key == ord("b"):
            show_camera = not show_camera

    cap.release()
    cv2.destroyAllWindows()
    landmarker.close()


if __name__ == "__main__":
    main()
