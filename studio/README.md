# Product study

The geometry in `render_device.py` is a conceptual model assembled from public catalog dimensions and visual references. It is not a forecast of the actual hardware internals or a manufacturer CAD asset. The web demo uses pre-rendered stills and an optional silent MP4; no 3D runtime is loaded in the browser.

Requires Blender 4.3+. Run `blender -b --python studio/render_device.py` to recreate the scene and stills. The script writes to `studio/final_render/`. The demo does not need Blender to run.

For the motion pass, load the saved scene with `blender -b studio/final_render/demo-studio.blend --python studio/render_clip.py`. The output is a numbered PNG sequence for encoding as a silent H.264 MP4.

Example web encode after rendering:

```sh
ffmpeg -framerate 8 -pattern_type glob -i 'studio/final_render/pass_*.png' \
  -vf 'scale=640:640:flags=lanczos,hqdn3d=1.4:1.2:3:2,tpad=start_duration=0.25:stop_duration=0.625:start_mode=clone:stop_mode=clone,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1' \
  -an -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart device-motion.mp4
```
